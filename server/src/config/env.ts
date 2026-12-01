import 'dotenv/config';
import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    API_PREFIX: z.string().startsWith('/').default('/api/v1'),
    MONGODB_URI: z
      .string()
      .url()
      .default(
        'mongodb://127.0.0.1:27017/inventory?replicaSet=rs0&directConnection=true',
      ),
    MONGODB_DB_NAME: z.string().min(1).default('inventory'),
    JWT_ACCESS_SECRET: z
      .string()
      .min(16)
      .default('dev-access-secret-change-me'),
    JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
    JWT_REFRESH_SECRET: z
      .string()
      .min(16)
      .default('dev-refresh-secret-change-me'),
    JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
    COOKIE_SECRET: z.string().min(16).default('dev-cookie-secret-change-me'),
    FRONTEND_URL: z.string().url().default('http://localhost:5173'),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:5173,http://localhost:3000'),
    BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(16).default(12),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
    MAX_UPLOAD_FILES: z.coerce.number().int().positive().default(10),
    MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().default(5),
  })
  .refine(
    (value) =>
      value.NODE_ENV !== 'production' || Boolean(process.env.MONGODB_URI),
    {
      message: 'MONGODB_URI is required in production',
      path: ['MONGODB_URI'],
    },
  )
  .refine(
    (value) =>
      value.NODE_ENV !== 'production' ||
      (!value.JWT_ACCESS_SECRET.startsWith('dev-') &&
        !value.JWT_REFRESH_SECRET.startsWith('dev-') &&
        !value.COOKIE_SECRET.startsWith('dev-')),
    {
      message: 'Strong JWT and cookie secrets are required in production',
      path: ['JWT_ACCESS_SECRET'],
    },
  )
  .refine(
    (value) =>
      value.NODE_ENV !== 'production' || !value.CORS_ORIGINS.includes('*'),
    {
      message: 'Wildcard CORS origins are not allowed in production',
      path: ['CORS_ORIGINS'],
    },
  );

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration', parsed.error.issues);

  throw new Error('Invalid environment configuration');
}

const env = parsed.data;

export const config = {
  env: env.NODE_ENV,
  port: env.PORT,
  apiPrefix: env.API_PREFIX,
  mongodbUri: env.MONGODB_URI,
  mongodbDbName: env.MONGODB_DB_NAME,
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshSecret: env.JWT_REFRESH_SECRET,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  },
  cookieSecret: env.COOKIE_SECRET,
  frontendUrl: env.FRONTEND_URL,
  corsOrigins: env.CORS_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  bcryptSaltRounds: env.BCRYPT_SALT_ROUNDS,
  logLevel: env.LOG_LEVEL,
  rateLimit: { windowMs: env.RATE_LIMIT_WINDOW_MS, max: env.RATE_LIMIT_MAX },
  upload: { maxFiles: env.MAX_UPLOAD_FILES, maxSizeMb: env.MAX_UPLOAD_SIZE_MB },
} as const;

export type Config = typeof config;
