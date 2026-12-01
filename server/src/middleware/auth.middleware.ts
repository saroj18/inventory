import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { HTTP } from '../constants/httpStatus.js';
import { UserRole } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/token.js';

function extractAccessToken(req: Request): string | null {
  const authorization = req.header('authorization');

  if (authorization?.startsWith('Bearer ')) {
    return authorization.slice(7).trim() || null;
  }

  const signed = req.signedCookies as Record<string, unknown> | undefined;

  const cookies = req.cookies as Record<string, unknown> | undefined;

  for (const name of [
    'accessToken',
    'adminAccessToken',
    'wholesalerAccessToken',
    'customerAccessToken',
  ]) {
    const fromPlain = cookies?.[name];

    if (typeof fromPlain === 'string' && fromPlain) {
      return fromPlain;
    }

    const fromSigned = signed?.[name];

    if (typeof fromSigned === 'string' && fromSigned) {
      return fromSigned.startsWith('s:') ? fromSigned.slice(2) : fromSigned;
    }
  }

  return null;
}

export const authenticate: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const token = extractAccessToken(req);

  if (!token) {
    next(new ApiError('Authentication required', HTTP.UNAUTHORIZED));

    return;
  }

  try {
    req.auth = verifyToken(token);

    req.user = {
      userId: req.auth.userId,
      role: req.auth.role,
      email: req.auth.email,
    };

    next();
  } catch {
    next(new ApiError('Invalid or expired access token', HTTP.UNAUTHORIZED));
  }
};

export function AccessOnlyFor(roles: UserRole[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    authenticate(req, res, (error?: unknown) => {
      if (error) {
        next(error);

        return;
      }

      if (!req.auth) {
        next(new ApiError('Authentication required', HTTP.UNAUTHORIZED));

        return;
      }

      if (roles.length === 0 || !roles.includes(req.auth.role)) {
        next(new ApiError('Access denied for this role', HTTP.FORBIDDEN));

        return;
      }

      next();
    });
  };
}
