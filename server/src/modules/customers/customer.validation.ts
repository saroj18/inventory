import { z } from 'zod';
import { paginationQuerySchema } from '../users/user.validation.js';
import { objectIdSchema } from '../users/user.validation.js';

export const createCustomerProfileSchema = z
  .object({
    dateOfBirth: z.coerce.date().optional(),
    preferredCategories: z.array(objectIdSchema).optional().default([]),
  })
  .strict();

export const updateCustomerProfileSchema =
  createCustomerProfileSchema.partial();

export const customerQuerySchema = paginationQuerySchema.extend({
  userId: objectIdSchema.optional(),
});

export type CreateCustomerProfileInput = z.infer<
  typeof createCustomerProfileSchema
>;

export type UpdateCustomerProfileInput = z.infer<
  typeof updateCustomerProfileSchema
>;
