import { randomUUID } from 'node:crypto';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll } from 'vitest';
import type { MongoMemoryReplSet } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';

process.env.LOG_LEVEL = 'silent';

process.env.CORS_ORIGINS = 'http://localhost:5173';

process.env.RATE_LIMIT_MAX = '1000';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-long-enough';

process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-long-enough';

process.env.COOKIE_SECRET = 'test-cookie-secret-long-enough';

let replSet: MongoMemoryReplSet | undefined;

let dbPath = '';

let database: typeof import('../src/config/database.js') | undefined;

beforeAll(async () => {
  const { MongoMemoryReplSet: MemoryReplSet } =
    await import('mongodb-memory-server');

  dbPath = resolve(process.cwd(), '.tmp', `mongo-replset-${randomUUID()}`);

  mkdirSync(dbPath, { recursive: true });

  replSet = await MemoryReplSet.create({
    replSet: { count: 1 },
    instanceOpts: [{ dbPath, args: ['--wiredTigerCacheSizeGB=0.25'] }],
  });

  process.env.MONGODB_URI = replSet.getUri();

  process.env.MONGODB_DB_NAME = `inventory_test_${randomUUID().replace(/-/g, '')}`;

  database = await import('../src/config/database.js');

  await database.connectDatabase(process.env.MONGODB_URI);
});

afterAll(async () => {
  if (database) {
    await database.disconnectDatabase();
  }

  if (replSet) {
    await replSet.stop();
  }

  if (dbPath) {
    rmSync(dbPath, { recursive: true, force: true });
  }
});
