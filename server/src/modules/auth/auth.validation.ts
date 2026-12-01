import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/\d/, 'Password must include a number');

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.email().max(254),
    phone: z.string().trim().max(30).optional().default(''),
    password: passwordSchema,
    role: z.enum(['Admin', 'Wholesaler', 'Customer']).default('Customer'),
    businessName: z.string().trim().max(150).optional().default(''),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.email().max(254),
    password: z.string().min(1).max(128),
  })
  .strict();

export const refreshTokenSchema = z
  .object({
    refreshToken: z.string().min(10).optional(),
  })
  .strict();

export const forgotPasswordSchema = z
  .object({
    email: z.email().max(254),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10),
    password: passwordSchema,
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(8).max(128),
    newPassword: z.string().min(8).max(128),
  })
  .strict();

export const activateSchema = z
  .object({
    token: z.string().min(10),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export type ActivateInput = z.infer<typeof activateSchema>;
