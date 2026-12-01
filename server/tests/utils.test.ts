import { z } from 'zod';
import { describe, expect, it } from 'vitest';
import {
  ApiError,
  ApiResponse,
  ZodApiError,
  generateSlug,
  getPagination,
  getPaginationMeta,
} from '../src/utils/index.js';
import { comparePassword, hashPassword } from '../src/utils/password.js';

describe('shared utilities', () => {
  it('serializes the mandated response envelope', () => {
    const response = new ApiResponse('Created', 201, { id: '1' }, { page: 1 });

    expect(response.toJSON()).toEqual({
      success: true,
      message: 'Created',
      statusCode: 201,
      data: { id: '1' },
      meta: { page: 1 },
    });
  });

  it('preserves api error status codes', () => {
    const error = new ApiError('Bad request', 400);

    expect(error).toBeInstanceOf(Error);

    expect(error.statusCode).toBe(400);
  });

  it('stores zod issues on validation errors', () => {
    const parsed = z.object({ email: z.email() }).safeParse({ email: 'nope' });

    if (parsed.success) {
      throw new Error('Expected validation failure');
    }

    const error = new ZodApiError(parsed.error.issues);

    expect(error.statusCode).toBe(400);

    expect(error.issues).toHaveLength(1);
  });

  it('computes pagination metadata', () => {
    expect(getPagination('2', '20')).toEqual({ page: 2, limit: 20, skip: 20 });

    expect(getPaginationMeta(45, 2, 20)).toEqual({
      page: 2,
      limit: 20,
      total: 45,
      totalPages: 3,
      hasNext: true,
    });
  });

  it('hashes and verifies passwords', async () => {
    const hash = await hashPassword('Password123');

    expect(hash).not.toContain('Password123');

    expect(await comparePassword('Password123', hash)).toBe(true);

    expect(await comparePassword('WrongPassword123', hash)).toBe(false);
  });

  it('generates slugs', () => {
    expect(generateSlug('  Hello, World!  ')).toBe('hello-world');
  });
});
