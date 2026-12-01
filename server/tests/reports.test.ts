import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { UserRole } from '../src/constants/roles.js';
import { api, auth, registerUser, type TestUser } from './helpers.js';

let adminUser: TestUser | undefined;

async function bootstrapAdmin(): Promise<TestUser> {
  if (adminUser) {
    return adminUser;
  }

  const email = `admin-${randomUUID()}@example.test`;

  const admin = await registerUser(UserRole.ADMIN);

  adminUser = { ...admin, email, password: 'Password123' };

  return adminUser;
}

describe('reports, dashboard, and admin overview', () => {
  it('returns system and role-specific dashboards', async () => {
    const admin = await bootstrapAdmin();

    const wholesaler = await registerUser(
      UserRole.WHOLESALER,
      'Dashboard Supply',
    );

    const customer = await registerUser(UserRole.CUSTOMER);

    const overview = await api
      .get('/api/v1/admin/overview')
      .set(auth(admin.token));

    expect(overview.status).toBe(200);

    expect(overview.body.data.users.Customer).toBeGreaterThan(0);

    const adminDashboard = await api
      .get('/api/v1/dashboard')
      .set(auth(admin.token));

    expect(adminDashboard.status).toBe(200);

    expect(adminDashboard.body.data.role).toBe('Admin');

    const wholesalerDashboard = await api
      .get('/api/v1/dashboard')
      .set(auth(wholesaler.token));

    expect(wholesalerDashboard.status).toBe(200);

    expect(wholesalerDashboard.body.data.role).toBe('Wholesaler');

    const customerDashboard = await api
      .get('/api/v1/dashboard')
      .set(auth(customer.token));

    expect(customerDashboard.status).toBe(200);

    expect(customerDashboard.body.data.role).toBe('Customer');
  });

  it('generates reports for admin and wholesaler', async () => {
    const admin = await bootstrapAdmin();

    const wholesaler = await registerUser(UserRole.WHOLESALER);

    const sales = await api
      .get('/api/v1/reports/sales')
      .set(auth(admin.token))
      .query({ fromDate: '2020-01-01', toDate: '2030-01-01' });

    expect(sales.status).toBe(200);

    expect(Array.isArray(sales.body.data.daily)).toBe(true);

    const valuation = await api
      .get('/api/v1/reports/inventory-valuation')
      .set(auth(wholesaler.token));

    expect(valuation.status).toBe(200);

    expect(Array.isArray(valuation.body.data.items)).toBe(true);

    const top = await api
      .get('/api/v1/reports/top-products')
      .set(auth(admin.token))
      .query({ fromDate: '2020-01-01', toDate: '2030-01-01' });

    expect(top.status).toBe(200);

    expect(Array.isArray(top.body.data)).toBe(true);
  });

  it('lists users and audit logs for admins', async () => {
    const admin = await bootstrapAdmin();

    const audit = await api
      .get('/api/v1/admin/audit-logs')
      .set(auth(admin.token));

    expect(audit.status).toBe(200);

    expect(Array.isArray(audit.body.data)).toBe(true);

    const users = await api.get('/api/v1/users').set(auth(admin.token));

    expect(users.status).toBe(200);

    expect(users.body.data.length).toBeGreaterThan(0);
  });
});
