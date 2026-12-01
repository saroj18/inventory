import { z } from 'zod';
import { paginationQuerySchema } from '../users/user.validation.js';

export const createWholesalerProfileSchema = z
  .object({
    businessName: z.string().trim().min(2).max(150),
    businessType: z.string().trim().max(100).optional().default(''),
    taxId: z.string().trim().max(60).optional().default(''),
    registrationNumber: z.string().trim().max(60).optional().default(''),
    description: z.string().trim().max(2000).optional().default(''),
    website: z.string().trim().max(300).optional().default(''),
    logoUrl: z.string().trim().max(500).optional().default(''),
  })
  .strict();

export const updateWholesalerProfileSchema =
  createWholesalerProfileSchema.partial();

export const verifyWholesalerSchema = z
  .object({
    isVerified: z.boolean(),
  })
  .strict();

export const wholesalerQuerySchema = paginationQuerySchema.extend({
  isVerified: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
});

export type CreateWholesalerProfileInput = z.infer<
  typeof createWholesalerProfileSchema
>;

export type UpdateWholesalerProfileInput = z.infer<
  typeof updateWholesalerProfileSchema
>;
