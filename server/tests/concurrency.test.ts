import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { UserRole } from '../src/constants/roles.js';
import { InventoryModel } from '../src/modules/inventory/inventory.model.js';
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

let wholesaler: TestUser;

let customerA: TestUser;

let customerB: TestUser;

let productId: string;

beforeAll(async () => {
  const admin = await registerUser(UserRole.ADMIN);

  wholesaler = await registerUser(UserRole.WHOLESALER, 'Concurrency Supply');

  customerA = await registerUser(UserRole.CUSTOMER);

  customerB = await registerUser(UserRole.CUSTOMER);

  const product = await createProduct(
    admin.token,
    wholesaler.id,
    undefined,
    10,
  );

  productId = product.id;

  await addStock(wholesaler.token, productId, 1);

  await addToCart(customerA.token, productId, 1);

  await addToCart(customerB.token, productId, 1);
});

describe('concurrent checkout', () => {
  it('prevents overselling with atomic inventory updates', async () => {
    const results = await Promise.allSettled([
      api
        .post('/api/v1/orders/checkout')
        .set(auth(customerA.token))
        .set('Idempotency-Key', `race-a-${randomUUID()}`)
        .send({ shippingAddress }),
      api
        .post('/api/v1/orders/checkout')
        .set(auth(customerB.token))
        .set('Idempotency-Key', `race-b-${randomUUID()}`)
        .send({ shippingAddress }),
    ]);

    const statuses = results.map((result) =>
      result.status === 'fulfilled' ? result.value.status : 'rejected',
    );

    expect(statuses.filter((status) => status === 201)).toHaveLength(1);

    expect(statuses.filter((status) => status === 400)).toHaveLength(1);

    const inventory = await InventoryModel.findOne({ productId }).lean();

    expect(inventory?.quantity).toBe(0);

    expect(inventory?.reserved).toBe(1);

    const orders = await OrderModel.find({
      wholesalerId: wholesaler.id,
    }).lean();

    expect(orders).toHaveLength(1);
  });
});
