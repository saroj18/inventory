import { randomBytes, randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { config } from '../../config/env.js';
import { HTTP } from '../../constants/httpStatus.js';
import { UserRole } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { comparePassword, hashPassword } from '../../utils/password.js';
import {
  generateRefreshToken,
  generateToken,
  hashToken,
  verifyRefreshToken,
  type TokenPayload,
} from '../../utils/token.js';
import { logger } from '../../utils/logger.js';
import { sanitizeUser } from '../../utils/sanitizeUser.js';
import {
  RefreshTokenModel as SessionModel,
  type RefreshToken,
} from './auth.model.js';
import type {
  ActivateInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from './auth.validation.js';
import {
  UserModel,
  type User,
  type UserDocument,
} from '../users/user.model.js';
import { WholesalerProfileModel } from '../wholesalers/wholesaler.model.js';
import { CustomerProfileModel } from '../customers/customer.model.js';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: ReturnType<typeof sanitizeUser>;
  tokens: AuthTokens;
}

function toObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError('Invalid user identifier', HTTP.BAD_REQUEST);
  }

  return new Types.ObjectId(id);
}

function buildPayload(
  user: UserDocument | { _id: Types.ObjectId; email: string; role: UserRole },
): TokenPayload {
  return {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };
}

async function issueTokens(
  user: UserDocument,
  family: string = randomUUID(),
): Promise<AuthTokens> {
  const payload = buildPayload(user);

  const accessToken = generateToken(payload);

  const refreshToken = generateRefreshToken(payload);

  const decoded = jwt.decode(refreshToken) as { exp?: number } | null;

  const expiresAt = new Date(
    (decoded?.exp ?? Math.floor(Date.now() / 1000) + 604_800) * 1000,
  );

  await SessionModel.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    family,
    expiresAt,
  });

  return { accessToken, refreshToken };
}

async function findUserByEmail(email: string): Promise<UserDocument | null> {
  return UserModel.findOne({ email: email.toLowerCase().trim() })
    .select('+password')
    .exec();
}

function buildActivationToken(): string {
  return randomBytes(32).toString('hex');
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const email = input.email.toLowerCase().trim();

  if (await UserModel.exists({ email })) {
    throw new ApiError('Email is already registered', HTTP.CONFLICT);
  }

  const role: UserRole = input.role as UserRole;

  if (role === UserRole.ADMIN) {
    const hasAdmin = await UserModel.exists({ role: UserRole.ADMIN });

    if (hasAdmin) {
      throw new ApiError('Admin registration is closed', HTTP.FORBIDDEN);
    }
  }

  const activationToken = buildActivationToken();

  const passwordHash = await hashPassword(input.password);

  const user = await UserModel.create({
    name: input.name,
    email,
    phone: input.phone,
    password: passwordHash,
    role,
    isActive: true,
    businessName: input.businessName,
    activationTokenHash: hashToken(activationToken),
  });

  if (role === UserRole.WHOLESALER) {
    await WholesalerProfileModel.create({
      userId: user._id,
      businessName: input.businessName || input.name,
    });
  } else if (role === UserRole.CUSTOMER) {
    await CustomerProfileModel.create({ userId: user._id });
  }

  if (config.env !== 'production') {
    logger.info(
      { event: 'auth.activation_token_issued' },
      'Development activation token issued',
    );
  }

  const tokens = await issueTokens(user);

  return { user: sanitizeUser(user), tokens };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await findUserByEmail(input.email);

  if (!user || !(await comparePassword(input.password, user.password))) {
    throw new ApiError('Invalid email or password', HTTP.UNAUTHORIZED);
  }

  if (!user.isActive) {
    throw new ApiError('Account is deactivated', HTTP.FORBIDDEN);
  }

  const tokens = await issueTokens(user);

  return { user: sanitizeUser(user), tokens };
}

export async function refreshSession(
  refreshToken: string | undefined,
): Promise<AuthResult> {
  if (!refreshToken) {
    throw new ApiError('Refresh token is required', HTTP.UNAUTHORIZED);
  }

  let payload: TokenPayload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError('Invalid or expired refresh token', HTTP.UNAUTHORIZED);
  }

  const tokenHash = hashToken(refreshToken);

  const session = await SessionModel.findOne({ tokenHash }).exec();

  if (
    !session ||
    session.revokedAt ||
    session.expiresAt.getTime() < Date.now()
  ) {
    if (session?.family) {
      await SessionModel.updateMany(
        { family: session.family },
        { $set: { revokedAt: new Date() } },
      );
    }

    throw new ApiError('Refresh token has been revoked', HTTP.UNAUTHORIZED);
  }

  const user = await UserModel.findById(payload.userId).exec();

  if (!user || !user.isActive) {
    throw new ApiError('Account is unavailable', HTTP.UNAUTHORIZED);
  }

  const tokens = await issueTokens(user, session.family);

  session.revokedAt = new Date();

  session.replacedByTokenHash = hashToken(tokens.refreshToken);

  await session.save();

  return { user: sanitizeUser(user), tokens };
}

export async function logout(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) {
    return;
  }

  await SessionModel.updateOne(
    { tokenHash: hashToken(refreshToken), revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );
}

export async function logoutAllSessions(userId: string): Promise<void> {
  await SessionModel.updateMany(
    { userId: toObjectId(userId), revokedAt: { $exists: false } },
    { $set: { revokedAt: new Date() } },
  );
}

export async function getMe(userId: string) {
  const user = await UserModel.findById(toObjectId(userId)).exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  if (!user.isActive) {
    throw new ApiError('Account is deactivated', HTTP.FORBIDDEN);
  }

  return sanitizeUser(user);
}

export async function forgotPassword(
  input: ForgotPasswordInput,
): Promise<void> {
  const user = await UserModel.findOne({
    email: input.email.toLowerCase().trim(),
  }).exec();

  if (!user) {
    return;
  }

  const token = randomBytes(32).toString('hex');

  user.passwordResetTokenHash = hashToken(token);

  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);

  await user.save();

  if (config.env !== 'production') {
    logger.info(
      { event: 'auth.password_reset_token_issued' },
      'Development password reset token issued',
    );
  }
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const user = await UserModel.findOne({
    passwordResetTokenHash: hashToken(input.token),
    passwordResetExpiresAt: { $gt: new Date() },
  })
    .select('+passwordResetTokenHash')
    .exec();

  if (!user) {
    throw new ApiError(
      'Invalid or expired password reset token',
      HTTP.BAD_REQUEST,
    );
  }

  user.password = await hashPassword(input.password);

  user.passwordResetTokenHash = undefined;

  user.passwordResetExpiresAt = undefined;

  await user.save();

  await logoutAllSessions(user._id.toString());
}

export async function activateAccount(input: ActivateInput): Promise<void> {
  const user = await UserModel.findOne({
    activationTokenHash: hashToken(input.token),
  }).exec();

  if (!user) {
    throw new ApiError('Invalid activation token', HTTP.BAD_REQUEST);
  }

  user.isActive = true;

  user.activationTokenHash = undefined;

  await user.save();
}

export async function updateProfile(
  userId: string,
  input: { name?: string; email?: string; phone?: string },
): Promise<User> {
  const user = await UserModel.findById(toObjectId(userId)).exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  if (input.name !== undefined) {
    user.name = input.name;
  }

  if (input.email !== undefined) {
    user.email = input.email;
  }

  if (input.phone !== undefined) {
    user.phone = input.phone;
  }

  await user.save();

  return sanitizeUser(user) as any;
}

export async function listSessions(userId: string): Promise<RefreshToken[]> {
  return SessionModel.find({
    userId: toObjectId(userId),
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1 })
    .select('-tokenHash')
    .lean()
    .exec();
}

export async function changePassword(
  userId: string,
  {
    currentPassword,
    newPassword,
  }: { currentPassword: string; newPassword: string },
): Promise<void> {
  const user = await UserModel.findById(toObjectId(userId))
    .select('+password')
    .exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  const isMatch = await comparePassword(currentPassword, user.password);

  if (!isMatch) {
    throw new ApiError('Current password is incorrect', HTTP.UNAUTHORIZED);
  }

  user.password = await hashPassword(newPassword);

  await user.save();

  const meta = {
    actorId: user._id.toString(),
    actorRole: user.role,
    action: 'PASSWORD_CHANGED',
    entityType: 'User',
    entityId: user._id.toString(),
  };
}
