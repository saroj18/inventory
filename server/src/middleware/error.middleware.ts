import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { HTTP } from '../constants/httpStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { ZodApiError } from '../utils/ZodApiError.js';
import { logger } from '../utils/logger.js';

interface MongoServerError {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export const errorMiddleware: ErrorRequestHandler = (
  error,
  req,
  res,
  _next,
): void => {
  if (res.headersSent) {
    _next(error);

    return;
  }

  let statusCode: number = HTTP.INTERNAL_SERVER_ERROR;

  let message = 'Internal server error';

  let errors: unknown;

  if (error instanceof ZodApiError) {
    statusCode = error.statusCode;

    message = error.message;

    errors = error.issues;
  } else if (error instanceof ApiError) {
    statusCode = error.statusCode;

    message = error.message;

    errors = error.errors;
  } else if (error instanceof mongoose.Error.ValidationError) {
    statusCode = HTTP.BAD_REQUEST;

    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(', ');
  } else if (error instanceof mongoose.Error.CastError) {
    statusCode = HTTP.BAD_REQUEST;

    message = `Invalid value for ${error.path}`;
  } else if (error instanceof SyntaxError && 'body' in error) {
    statusCode = HTTP.BAD_REQUEST;

    message = 'Malformed JSON body';
  } else if ((error as MongoServerError)?.code === 11000) {
    statusCode = HTTP.CONFLICT;

    message = 'Resource already exists or conflicts with existing data';

    errors = (error as MongoServerError).keyValue;
  } else if (error instanceof Error && error.name === 'MulterError') {
    statusCode = HTTP.BAD_REQUEST;

    message = error.message;
  } else if (
    error instanceof Error &&
    error.message.includes('Origin not allowed')
  ) {
    statusCode = HTTP.FORBIDDEN;

    message = error.message;
  }

  const logPayload = {
    err: error,
    event:
      statusCode >= HTTP.INTERNAL_SERVER_ERROR
        ? 'http.request.error'
        : 'http.request.rejected',
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    statusCode,
  };

  if (statusCode >= HTTP.INTERNAL_SERVER_ERROR) {
    logger.error(logPayload, 'HTTP request failed');
  } else {
    logger.warn(logPayload, 'HTTP request rejected');
  }

  res.status(statusCode).json({
    success: false,
    message,
    statusCode,
    code: String(statusCode).padStart(3, '0'),
    ...(errors !== undefined ? { errors } : {}),
  });
};
