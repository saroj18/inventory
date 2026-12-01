import { z } from 'zod';
import { ORDER_STATUSES } from '../../constants/orderStatus.js';
import {
  objectIdSchema,
  paginationQuerySchema,
} from '../users/user.validation.js';

export const orderIdParamSchema = z.object({ id: objectIdSchema }).strict();

export const idempotencyKeySchema = z.string().trim().min(8).max(200);

export const orderQuerySchema = paginationQuerySchema.extend({
  status: z.enum(ORDER_STATUSES as [string, ...string[]]).optional(),
  customerId: objectIdSchema.optional(),
  wholesalerId: objectIdSchema.optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  sort: z.string().trim().max(100).optional(),
});

export const updateOrderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES as [string, ...string[]]),
    note: z.string().trim().max(500).optional().default(''),
  })
  .strict();

export const cancelOrderSchema = z
  .object({
    reason: z.string().trim().min(3).max(500),
  })
  .strict();

export type OrderQueryInput = z.infer<typeof orderQuerySchema>;

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;
