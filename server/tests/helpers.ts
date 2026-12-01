import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { app } from '../src/app.js';
import { UserRole } from '../src/constants/roles.js';

export const api = request(app);

export interface TestUser {
  id: string;
  email: string;
  password: string;
  token: string;
  refreshToken: string;
  role: UserRole;
}

export async function registerUser(
  role: UserRole,
  businessName?: string,
): Promise<TestUser> {
  const email = `${role.toLowerCase()}-${randomUUID()}@example.test`;

  const password = 'Password123';

  const response = await api.post('/api/v1/auth/register').send({
    name: `${role} User`,
    email,
    password,
    role,
    businessName: businessName ?? `${role} Business`,
  });

  expectStatus(response, [200, 201]);

  return {
    id: response.body.data.user.id,
    email,
    password,
    token: response.body.data.accessToken,
    refreshToken: response.body.data.refreshToken,
    role,
  };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<TestUser> {
  const response = await api
    .post('/api/v1/auth/login')
    .send({ email, password });

  expectStatus(response, [200]);

  return {
    id: response.body.data.user.id,
    email,
    password,
    token: response.body.data.accessToken,
    refreshToken: response.body.data.refreshToken,
    role: response.body.data.user.role,
  };
}

export function auth(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

export async function createCategory(token: string): Promise<string> {
  const response = await api
    .post('/api/v1/categories')
    .set(auth(token))
    .send({ name: `Category ${randomUUID()}`, description: 'Test category' });

  expectStatus(response, [201]);

  return response.body.data._id;
}

export interface TestProduct {
  id: string;
  categoryId: string;
}

export async function createProduct(
  adminToken: string,
  wholesalerId: string,
  categoryId?: string,
  price = 25,
): Promise<TestProduct> {
  const resolvedCategory = categoryId ?? (await createCategory(adminToken));

  const response = await api
    .post('/api/v1/products')
    .set(auth(adminToken))
    .send({
      name: `Product ${randomUUID()}`,
      description: 'Test product',
      price,
      categoryId: resolvedCategory,
      wholesalerId,
      status: 'Active',
    });

  expectStatus(response, [201]);

  return { id: response.body.data._id, categoryId: resolvedCategory };
}

export async function addStock(
  token: string,
  productId: string,
  quantity: number,
): Promise<void> {
  const response = await api
    .post('/api/v1/inventory/add')
    .set(auth(token))
    .send({ productId, quantity, reason: 'Test stock' });

  expectStatus(response, [200]);
}

export async function addToCart(
  token: string,
  productId: string,
  quantity: number,
): Promise<void> {
  const response = await api
    .post('/api/v1/cart/items')
    .set(auth(token))
    .send({ productId, quantity });

  expectStatus(response, [200]);
}

export const shippingAddress = {
  line1: '123 Test Street',
  city: 'Test City',
  state: 'TS',
  postalCode: '12345',
  country: 'US',
};

export function expectStatus(
  response: { status: number; body: unknown },
  allowed: number[],
): void {
  if (!allowed.includes(response.status)) {
    throw new Error(
      `Unexpected status ${response.status}: ${JSON.stringify(response.body)}`,
    );
  }
}
