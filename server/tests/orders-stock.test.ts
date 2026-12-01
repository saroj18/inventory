import { randomUUID } from 'node:crypto';
import { Types } from 'mongoose';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { OrderStatus } from '../src/constants/orderStatus.js';
import { UserRole } from '../src/constants/roles.js';
import { AuditLogModel } from '../src/modules/audit-logs/auditLog.model.js';
import { CustomerProfileModel } from '../src/modules/customers/customer.model.js';
import { OrderModel } from '../src/modules/orders/order.model.js';
import { UserModel } from '../src/modules/users/user.model.js';
import {
  createOrdersFromCart,
  updateOrderStatus,
} from '../src/modules/orders/orders.service.js';
import { ProductModel } from '../src/modules/products/product.model.js';

const customerId = new Types.ObjectId();

const wholesalerId = new Types.ObjectId();

const productId = new Types.ObjectId();

async function createProduct(stock: number) {
  await ProductModel.create({
    _id: productId,
    name: 'Stock Test Product',
    slug: `stock-test-${randomUUID()}`,
    price: 12,
    category: 'Test',
    stock,
    createdBy: wholesalerId,
    status: 'Active',
  });
}

beforeEach(async () => {
  await UserModel.create([
    {
      _id: customerId,
      name: 'Stock Test Customer',
      email: `customer-${randomUUID()}@example.test`,
      password: 'TestPassword123',
      role: UserRole.CUSTOMER,
    },
    {
      _id: wholesalerId,
      name: 'Stock Test Wholesaler',
      email: `wholesaler-${randomUUID()}@example.test`,
      password: 'TestPassword123',
      role: UserRole.WHOLESALER,
    },
  ]);
});

afterEach(async () => {
  const orders = await OrderModel.find({ customerId }).select('_id').lean();

  const orderIds = orders.map((order) => order._id.toString());

  await Promise.all([
    OrderModel.deleteMany({ customerId }),
    ProductModel.deleteOne({ _id: productId }),
    CustomerProfileModel.deleteOne({ userId: customerId }),
    AuditLogModel.deleteMany({ entityId: { $in: orderIds } }),
    UserModel.deleteMany({ _id: { $in: [customerId, wholesalerId] } }),
  ]);
});

describe('order stock management', () => {
  it('decrements stock by the quantity ordered', async () => {
    await createProduct(3);

    const order = await createOrdersFromCart(
      customerId.toString(),
      { items: [{ productId: productId.toString(), quantity: 2 }] },
      {},
    );

    const product = await ProductModel.findById(productId).lean();

    expect(product?.stock).toBe(1);

    expect(order.items[0].quantity).toBe(2);
  });

  it('rejects orders when stock is zero without creating an order', async () => {
    await createProduct(0);

    await expect(
      createOrdersFromCart(
        customerId.toString(),
        { items: [{ productId: productId.toString(), quantity: 1 }] },
        {},
      ),
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(await OrderModel.countDocuments({ customerId })).toBe(0);
  });

  it('rejects a quantity greater than available stock', async () => {
    await createProduct(4);

    await expect(
      createOrdersFromCart(customerId.toString(), {
        items: [{ productId: productId.toString(), quantity: 5 }],
      }),
    ).rejects.toMatchObject({
      statusCode: 400,
      message:
        'Insufficient stock for Stock Test Product: requested 5, available 4',
    });

    const product = await ProductModel.findById(productId).lean();

    expect(product?.stock).toBe(4);
    expect(await OrderModel.countDocuments({ customerId })).toBe(0);
  });

  it('restores stock when an order is cancelled', async () => {
    await createProduct(3);

    const order = await createOrdersFromCart(
      customerId.toString(),
      { items: [{ productId: productId.toString(), quantity: 2 }] },
      {},
    );

    const actor = {
      userId: customerId.toString(),
      email: 'customer@example.test',
      role: UserRole.ADMIN,
    };

    await updateOrderStatus(
      order._id.toString(),
      OrderStatus.CANCELLED,
      'Customer cancelled',
      actor,
      {},
    );

    await expect(
      updateOrderStatus(
        order._id.toString(),
        OrderStatus.CANCELLED,
        'Customer cancelled again',
        actor,
        {},
      ),
    ).rejects.toMatchObject({ statusCode: 400 });

    const product = await ProductModel.findById(productId).lean();

    expect(product?.stock).toBe(3);
  });
});
