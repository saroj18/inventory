import { z } from 'zod';
import { objectIdSchema } from '../users/user.validation.js';

export const createProductSchema = z
  .object({
    name: z.string().trim().min(2).max(200),
    description: z.string().trim().max(5000).optional().default(''),
    price: z.number().nonnegative().max(1_000_000),
    category: z.string().trim().min(2).max(200),
    stock: z.number().int().nonnegative().max(1_000_000).optional().default(0),
    sku: z.string().trim().max(100).optional().default(''),
    wholesalerId: objectIdSchema.optional(),
  })
  .strict();

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;

export type UpdateProductInput = z.infer<typeof updateProductSchema>;
