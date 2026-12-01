import cors, { type CorsOptions } from 'cors';
import { config } from './env.js';

const allowedOrigins = new Set([...config.corsOrigins, config.frontendUrl]);

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);

      return;
    }

    callback(new Error('Origin not allowed by CORS policy'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Idempotency-Key',
    'X-Request-Id',
  ],
  maxAge: 600,
};

export const corsMiddleware = cors(corsOptions);
