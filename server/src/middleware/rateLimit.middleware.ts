import rateLimit from 'express-rate-limit';
import { config } from '../config/env.js';
import type { RequestHandler } from 'express';

export const apiRateLimiter: RequestHandler = rateLimit({
  windowMs: config.rateLimit.windowMs,
  limit: config.rateLimit.max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many requests, please try again later',
      statusCode: 429,
      requestId: req.requestId,
    });
  },
});
