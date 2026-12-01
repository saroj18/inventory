import { z } from 'zod';
import { objectIdSchema } from '../users/user.validation.js';

export const checkoutSchema = z.object({
  items: z
    .array(
      z
        .object({
          productId: objectIdSchema,
          quantity: z.number().int().positive(),
        })
        .strict(),
    )
    .min(1)
    .max(100),
  notes: z.string().trim().max(1000).optional().default(''),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
