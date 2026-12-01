import { z } from 'zod';
import { objectIdSchema } from '../users/user.validation.js';

export const reportQuerySchema = z
  .object({
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
    wholesalerId: objectIdSchema.optional(),
  })
  .strict();
