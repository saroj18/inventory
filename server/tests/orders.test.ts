import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { UserRole } from '../src/constants/roles.js';
import { CustomerProfileModel } from '../src/modules/customers/customer.model.js';
import { InventoryModel } from '../src/modules/inventory/inventory.model.js';
import { InventoryTransactionModel } from '../src/modules/inventory/inventoryTransaction.model.js';
import { OrderModel } from '../src/modules/orders/order.model.js';
import {
  addStock,
  addToCart,
  api,
  auth,
  createProduct,
  registerUser,
  shippingAddress,
  type TestUser,
} from './helpers.js';

let admin: TestUser;

let wholesaler: TestUser;

let customer: TestUser;

let productId: string;

beforeAll(async () => {
  admin = await registerUser(UserRole.ADMIN);

  wholesaler = await registerUser(UserRole.WHOLESALER, 'Orders Test Supply');

  customer = await registerUser(UserRole.CUSTOMER);

  const product = await createProduct(admin.token, wholesaler.id);

  productId = product.id;

  await addStock(wholesaler.token, productId, 10);
});

describe('order lifecycle', () => {
  it('checks out idempotently, reserves stock, and records the ledger', async () => {
    await addToCart(customer.token, productId, 2);

    const key = `checkout-${randomUUID()}`;

    const response = await api
      .post('/api/v1/orders/checkout')
      .set(auth(customer.token))
      .set('Idempotency-Key', key)
      .send({ shippingAddress, paymentMethod: 'Manual' });

    expect(response.status).toBe(201);

    expect(response.body.data).toHaveLength(1);

    const order = response.body.data[0];

    expect(order.status).toBe('Pending');

    expect(order.items[0].quantity).toBe(2);

    expect(order.total).toBe(50);

    const customerProfile = await CustomerProfileModel.findOne({
      userId: customer.id,
    }).lean();

    expect(customerProfile?.totalOrders).toBe(1);

    const replay = await api
      .post('/api/v1/orders/checkout')
      .set(auth(customer.token))
      .set('Idempotency-Key', key)
      .send({ shippingAddress });

    expect(replay.status).toBe(201);

    expect(replay.body.data[0]._id).toBe(order._id);

    const inventory = await InventoryModel.findOne({ productId }).lean();

    expect(inventory?.quantity).toBe(8);

    expect(inventory?.reserved).toBe(2);

    const ledger = await InventoryTransactionModel.find({
      orderId: order._id,
    }).lean();

    expect(ledger).toHaveLength(1);

    expect(ledger[0].type).toBe('ORDER_PLACED');
  });

  it('restores stock exactly once on cancellation and rejects a second cancellation', async () => {
    await addToCart(customer.token, productId, 1);

    const key = `cancel-${randomUUID()}`;

    const created = await api
      .post('/api/v1/orders/checkout')
      .set(auth(customer.token))
      .set('Idempotency-Key', key)
      .send({ shippingAddress });

    expect(created.status).toBe(201);

    const orderId = created.body.data[0]._id;

    const cancelled = await api
      .post(`/api/v1/orders/${orderId}/cancel`)
      .set(auth(customer.token))
      .send({ reason: 'Changed mind' });

    expect(cancelled.status).toBe(200);

    expect(cancelled.body.data.status).toBe('Cancelled');

    const inventory = await InventoryModel.findOne({ productId }).lean();

    expect(inventory?.quantity).toBe(8);

    expect(inventory?.reserved).toBe(2);

    const cancellations = await InventoryTransactionModel.find({
      orderId,
      type: 'ORDER_CANCELLED',
    }).lean();

    expect(cancellations).toHaveLength(1);

    const again = await api
      .post(`/api/v1/orders/${orderId}/cancel`)
      .set(auth(customer.token))
      .send({ reason: 'Again' });

    expect(again.status).toBe(400);
  });

  it('enforces role transitions and rejects insufficient stock at checkout', async () => {
    await addToCart(customer.token, productId, 1);

    const key = `transition-${randomUUID()}`;

    const created = await api
      .post('/api/v1/orders/checkout')
      .set(auth(customer.token))
      .set('Idempotency-Key', key)
      .send({ shippingAddress });

    const orderId = created.body.data[0]._id;

    const confirm = await api
      .patch(`/api/v1/orders/${orderId}/status`)
      .set(auth(wholesaler.token))
      .send({ status: 'Confirmed' });

    expect(confirm.status).toBe(200);

    const illegalCustomerTransition = await api
      .patch(`/api/v1/orders/${orderId}/status`)
      .set(auth(customer.token))
      .send({ status: 'Delivered' });

    expect(illegalCustomerTransition.status).toBe(400);

    await addToCart(customer.token, productId, 1);

    const adjust = await api
      .patch('/api/v1/inventory/adjust')
      .set(auth(wholesaler.token))
      .send({ productId, quantity: 0, reason: 'Deplete stock' });

    expect(adjust.status).toBe(200);

    const insufficient = await api
      .post('/api/v1/orders/checkout')
      .set(auth(customer.token))
      .set('Idempotency-Key', `insufficient-${randomUUID()}`)
      .send({ shippingAddress });

    expect(insufficient.status).toBe(400);

    expect(insufficient.body.message).toContain('Insufficient stock');
  });

  it('prevents customers from managing stock and wholesalers from listing users', async () => {
    const stockDenied = await api
      .post('/api/v1/inventory/add')
      .set(auth(customer.token))
      .send({ productId, quantity: 5 });

    expect(stockDenied.status).toBe(403);

    const usersDenied = await api
      .get('/api/v1/users')
      .set(auth(wholesaler.token));

    expect(usersDenied.status).toBe(403);

    const count = await OrderModel.countDocuments();

    expect(count).toBeGreaterThanOrEqual(3);
  });
});
