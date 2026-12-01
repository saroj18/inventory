import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { UserRole } from '../src/constants/roles.js';
import {
  api,
  auth,
  registerUser,
  shippingAddress,
  type TestUser,
} from './helpers.js';

let adminUser: TestUser | undefined;

async function bootstrapAdmin(): Promise<{
  user: TestUser;
  responseStatus: number;
  body: unknown;
}> {
  if (adminUser) {
    return { user: adminUser, responseStatus: 201, body: {} };
  }

  const email = `admin-${randomUUID()}@example.test`;

  const password = 'Password123';

  const response = await api.post('/api/v1/auth/register').send({
    name: 'Bootstrap Admin',
    email,
    password,
    role: UserRole.ADMIN,
  });

  if (response.status !== 201) {
    throw new Error(`Admin bootstrap failed: ${JSON.stringify(response.body)}`);
  }

  adminUser = {
    id: response.body.data.user.id,
    email,
    password,
    token: response.body.data.accessToken,
    refreshToken: response.body.data.refreshToken,
    role: UserRole.ADMIN,
  };

  return {
    user: adminUser,
    responseStatus: response.status,
    body: response.body,
  };
}

describe('authentication and authorization', () => {
  it('registers the bootstrap admin and returns the mandated envelope', async () => {
    const result = await bootstrapAdmin();

    expect(result.responseStatus).toBe(201);

    expect(result.body).toMatchObject({ success: true, statusCode: 201 });
  });

  it('rejects a second admin registration', async () => {
    await bootstrapAdmin();

    const response = await api.post('/api/v1/auth/register').send({
      name: 'Second Admin',
      email: `admin2-${randomUUID()}@example.test`,
      password: 'Password123',
      role: UserRole.ADMIN,
    });

    expect(response.status).toBe(403);

    expect(response.body.statusCode).toBe(403);
  });

  it('logs in, reads the current user, and rotates refresh tokens', async () => {
    const user = await registerUser(UserRole.CUSTOMER);

    const login = await api.post('/api/v1/auth/login').send({
      email: user.email,
      password: user.password,
    });

    expect(login.status).toBe(200);
    expect(login.headers['set-cookie']).toBeUndefined();

    const me = await api
      .get('/api/v1/auth/me')
      .set(auth(login.body.data.accessToken));

    expect(me.status).toBe(200);

    expect(me.body.data.email).toBe(user.email);

    const cookieAuth = await api
      .get('/api/v1/auth/me')
      .set('Cookie', `accessToken=${login.body.data.accessToken}`);

    expect(cookieAuth.status).toBe(401);

    const refreshed = await api
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: login.body.data.refreshToken });

    expect(refreshed.status).toBe(200);

    expect(refreshed.body.data.refreshToken).not.toBe(
      login.body.data.refreshToken,
    );

    const reuse = await api
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: login.body.data.refreshToken });

    expect(reuse.status).toBe(401);
  });

  it('enforces role-based access and validation errors', async () => {
    const admin = await bootstrapAdmin();

    const customer = await registerUser(UserRole.CUSTOMER);

    const denied = await api.get('/api/v1/users').set(auth(customer.token));

    expect(denied.status).toBe(403);

    expect(denied.body.statusCode).toBe(403);

    const allowed = await api.get('/api/v1/users').set(auth(admin.user.token));

    expect(allowed.status).toBe(200);

    const invalid = await api.post('/api/v1/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'weak',
      role: UserRole.CUSTOMER,
    });

    expect(invalid.status).toBe(400);

    expect(invalid.body.statusCode).toBe(400);

    expect(Array.isArray(invalid.body.errors)).toBe(true);
  });

  it('validates checkout idempotency requirements', async () => {
    const customer = await registerUser(UserRole.CUSTOMER);

    const response = await api
      .post('/api/v1/orders/checkout')
      .set(auth(customer.token))
      .send({ shippingAddress });

    expect(response.status).toBe(400);

    expect(response.body.message).toContain('Idempotency-Key');
  });
});
