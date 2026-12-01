import { randomUUID } from 'node:crypto';
import { createHash } from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { config } from '../config/env.js';
import { UserRole } from '../constants/roles.js';

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  jti?: string;
}

function newTokenId(): string {
  return randomUUID();
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign({ ...payload, jti: newTokenId() }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn as SignOptions['expiresIn'],
  });
}

export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign({ ...payload, jti: newTokenId() }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwt.accessSecret) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwt.refreshSecret) as TokenPayload;
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
