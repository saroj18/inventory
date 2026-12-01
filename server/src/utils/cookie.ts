import type { CookieOptions, Response } from 'express';
import { config } from '../config/env.js';
import { UserRole } from '../constants/roles.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function cookieOptions(maxAge: number = SEVEN_DAYS_MS): CookieOptions {
  return {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: config.env === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge,
    signed: true,
  };
}

export function getCookieNames(role: UserRole): {
  access: string;
  refresh: string;
} {
  const names: Record<UserRole, { access: string; refresh: string }> = {
    [UserRole.ADMIN]: {
      access: 'adminAccessToken',
      refresh: 'adminRefreshToken',
    },
    [UserRole.WHOLESALER]: {
      access: 'wholesalerAccessToken',
      refresh: 'wholesalerRefreshToken',
    },
    [UserRole.CUSTOMER]: {
      access: 'customerAccessToken',
      refresh: 'customerRefreshToken',
    },
  };

  return names[role];
}

export function setAuthCookies(
  resp: Response,
  accessToken: string,
  refreshToken: string,
  role: UserRole,
): void {
  const names = getCookieNames(role);

  const options = cookieOptions();

  resp.cookie('accessToken', accessToken, options);

  resp.cookie('refreshToken', refreshToken, options);

  resp.cookie(names.access, accessToken, options);

  resp.cookie(names.refresh, refreshToken, options);
}

export function clearAuthCookies(resp: Response, role?: UserRole): void {
  const options = {
    ...cookieOptions(0),
    maxAge: undefined,
    expires: new Date(0),
  };

  resp.clearCookie('accessToken', options);

  resp.clearCookie('refreshToken', options);

  if (role) {
    const names = getCookieNames(role);

    resp.clearCookie(names.access, options);

    resp.clearCookie(names.refresh, options);
  }
}
