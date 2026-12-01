import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid object id');

export const idParamSchema = z.object({ id: objectIdSchema }).strict();

export const userIdParamSchema = idParamSchema;

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(30).optional(),
  avatarUrl: z.string().trim().max(500).optional(),
  businessName: z.string().trim().max(150).optional(),
});

export const changeRoleSchema = z
  .object({
    role: z.enum(['Admin', 'Wholesaler', 'Customer']),
  })
  .strict();

export const setActiveSchema = z
  .object({
    isActive: z.boolean(),
  })
  .strict();

export const userQuerySchema = z
  .object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    role: z.enum(['Admin', 'Wholesaler', 'Customer']).optional(),
    isActive: z
      .enum(['true', 'false'])
      .optional()
      .transform((value) =>
        value === undefined ? undefined : value === 'true',
      ),
    search: z.string().trim().max(100).optional(),
    sort: z.string().trim().max(100).optional(),
  })
  .strict();

export const paginationQuerySchema = z
  .object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export type ChangeRoleInput = z.infer<typeof changeRoleSchema>;

export type UserQueryInput = z.infer<typeof userQuerySchema>;
