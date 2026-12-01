import type { RequestHandler } from 'express';
import { HTTP } from '../constants/httpStatus.js';
import { ApiError } from '../utils/ApiError.js';

export const notFoundMiddleware: RequestHandler = (req, _res, next): void => {
  next(
    new ApiError(
      `Route ${req.method} ${req.originalUrl} not found`,
      HTTP.NOT_FOUND,
    ),
  );
};
