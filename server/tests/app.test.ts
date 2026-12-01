import { describe, expect, it } from 'vitest';
import { api } from './helpers.js';

describe('application shell', () => {
  it('returns a healthy envelope with replica set information', async () => {
    const response = await api.get('/api/v1/health/detailed');

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      success: true,
      statusCode: 200,
    });

    expect(response.body.data.status).toBe('ok');

    expect(response.body.data.database).toBe('connected');

    expect(response.body.data.replicaSet).toBeTruthy();

    expect(response.headers['x-request-id']).toBeTruthy();
  });

  it('returns a liveness response', async () => {
    const response = await api.get('/health');

    expect(response.status).toBe(200);

    expect(response.body.data.status).toBe('ok');
  });

  it('returns a consistent error envelope for unknown routes', async () => {
    const response = await api.get('/api/v1/does-not-exist');

    expect(response.status).toBe(404);

    expect(response.body).toMatchObject({ success: false, statusCode: 404 });
  });

  it('serves Swagger documentation', async () => {
    const response = await api.get('/api-docs/');

    expect(response.status).toBe(200);

    expect(response.text).toContain('swagger-ui');
  });
});
