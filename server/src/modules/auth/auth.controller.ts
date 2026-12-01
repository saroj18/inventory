import { HTTP } from '../../constants/httpStatus.js';
import { UserRole } from '../../constants/roles.js';
import {
  ApiResponse,
  ZodApiError,
  asyncHandler,
  getRequestMeta,
} from '../../utils/index.js';
import type { Response } from 'express';
import * as authService from './auth.service.js';
import {
  activateSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.validation.js';
import { updateUserSchema } from '../users/user.validation.js';

function sendAuthResult(
  res: Response,
  result: Awaited<ReturnType<typeof authService.login>>,
  message: string,
  statusCode: number,
): void {
  const role = result.user.role as UserRole;

  res.status(statusCode).json(
    new ApiResponse(message, statusCode, {
      user: result.user,
      accessToken: result.tokens.accessToken,
      refreshToken: result.tokens.refreshToken,
      role,
    }).toJSON(),
  );
}

const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const result = await authService.register(parsed.data);

  sendAuthResult(res, result, 'Registration successful', HTTP.CREATED);
});

const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const result = await authService.login(parsed.data);

  sendAuthResult(res, result, 'Login successful', HTTP.OK);
});

const refreshToken = asyncHandler(async (req, res) => {
  const parsed = refreshTokenSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const result = await authService.refreshSession(parsed.data.refreshToken);

  sendAuthResult(res, result, 'Token refreshed successfully', HTTP.OK);
});

const logout = asyncHandler(async (req, res) => {
  const parsed = refreshTokenSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  await authService.logout(parsed.data.refreshToken);

  res
    .status(HTTP.OK)
    .json(new ApiResponse('Logout successful', HTTP.OK, null).toJSON());
});

const logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutAllSessions(req.auth!.userId);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'All sessions revoked successfully',
        HTTP.OK,
        null,
      ).toJSON(),
    );
});

const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.auth!.userId);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Profile fetched successfully', HTTP.OK, user).toJSON(),
    );
});

const updateProfile = asyncHandler(async (req, res) => {
  const body = updateUserSchema.safeParse(req.body);

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const user = await authService.updateProfile(req.auth!.userId, body.data);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Profile updated successfully', HTTP.OK, user).toJSON(),
    );
});

const changePassword = asyncHandler(async (req, res) => {
  const body = changePasswordSchema.safeParse(req.body);

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  await authService.changePassword(req.auth!.userId, body.data);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Password changed successfully', HTTP.OK, null).toJSON(),
    );
});

const sessions = asyncHandler(async (req, res) => {
  const items = await authService.listSessions(req.auth!.userId);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Sessions fetched successfully', HTTP.OK, items).toJSON(),
    );
});

const forgotPassword = asyncHandler(async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  await authService.forgotPassword(parsed.data);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'If the email exists, password reset instructions have been sent',
        HTTP.OK,
        null,
      ).toJSON(),
    );
});

const resetPassword = asyncHandler(async (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  await authService.resetPassword(parsed.data);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Password reset successfully', HTTP.OK, null).toJSON(),
    );
});

const activate = asyncHandler(async (req, res) => {
  const parsed = activateSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  await authService.activateAccount(parsed.data);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Account activated successfully', HTTP.OK, null).toJSON(),
    );
});

export const authController = {
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  me,
  sessions,
  forgotPassword,
  resetPassword,
  activate,
  updateProfile,
  changePassword,
};
