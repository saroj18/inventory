import type { RequestHandler } from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const securityMiddlewares: RequestHandler[] = [
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
  mongoSanitize({
    onSanitize: ({ req, key }) => {
      loggerSanitize(req.originalUrl, key);
    },
  }),
];

function loggerSanitize(path: string, key: string): void {
  if (config.env !== 'production') {
    logger.warn(
      { event: 'security.input_sanitized', path: path.split('?')[0], key },
      'Removed an unsafe request input key',
    );
  }
}
