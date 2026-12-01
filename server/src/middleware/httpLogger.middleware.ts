import type { RequestHandler } from 'express';
import { logger } from '../utils/logger.js';

export const httpLoggerMiddleware: RequestHandler = (req, res, next): void => {
  const startedAt = Date.now();

  res.on('finish', () => {
    if (
      req.originalUrl === '/health' ||
      req.originalUrl.startsWith('/api/v1/health')
    ) {
      return;
    }

    logger.info(
      {
        event: 'http.request.completed',
        requestId: req.requestId,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
      },
      'HTTP request completed',
    );
  });

  next();
};
