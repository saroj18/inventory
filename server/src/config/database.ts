import mongoose, { type ClientSession } from 'mongoose';
import { config } from './env.js';
import { logger } from '../utils/logger.js';

export async function connectDatabase(
  uri: string = config.mongodbUri,
): Promise<void> {
  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    dbName: config.mongodbDbName,
    serverSelectionTimeoutMS: 10_000,
  });

  const database = mongoose.connection.db;

  if (!database) {
    throw new Error('MongoDB connection did not provide a database');
  }

  const orderCollections = await database
    .listCollections({ name: 'orders' }, { nameOnly: true })
    .toArray();

  if (orderCollections.length > 0) {
    const orders = database.collection('orders');

    const indexes = await orders.indexes();

    const legacyOrderNumberIndex = indexes.find(
      (index) =>
        index.name === 'orderNumber_1' &&
        index.unique === true &&
        Object.keys(index.key).length === 1 &&
        index.key.orderNumber === 1,
    );

    if (legacyOrderNumberIndex?.name) {
      await orders.dropIndex(legacyOrderNumberIndex.name);

      logger.warn(
        {
          event: 'database.legacy_index_removed',
          collection: 'orders',
          index: legacyOrderNumberIndex.name,
        },
        'Removed obsolete unique order number index',
      );
    }
  }

  logger.info(
    { event: 'database.connected', database: mongoose.connection.name },
    'MongoDB connected',
  );
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();

    logger.info({ event: 'database.disconnected' }, 'MongoDB disconnected');
  }
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function getReplicaSetName(): Promise<string | null> {
  if (!isDatabaseConnected() || !mongoose.connection.db) {
    return null;
  }

  const hello = (await mongoose.connection.db
    .admin()
    .command({ hello: 1 })) as {
    setName?: unknown;
  };

  return typeof hello.setName === 'string' && hello.setName.length > 0
    ? hello.setName
    : null;
}

interface TransactionError {
  code?: number;
  codeName?: string;
  hasErrorLabel?: (label: string) => boolean;
}

function isTransientError(error: unknown): boolean {
  const candidate = error as TransactionError;

  return (
    candidate?.hasErrorLabel?.('TransientTransactionError') === true ||
    candidate?.hasErrorLabel?.('UnknownTransactionCommitResult') === true ||
    candidate?.codeName === 'CannotStartTransaction' ||
    candidate?.code === 112
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runInTransaction<T>(
  work: (session: ClientSession) => Promise<T>,
  retries = 3,
): Promise<T> {
  const session = await mongoose.startSession();

  try {
    let result: T | undefined;

    for (let attempt = 1; attempt <= retries; attempt += 1) {
      try {
        await session.withTransaction(
          async () => {
            result = await work(session);
          },
          {
            readConcern: { level: 'snapshot' },
            writeConcern: { w: 'majority' },
          },
        );

        return result as T;
      } catch (error) {
        if (isTransientError(error) && attempt < retries) {
          await delay(25 * 2 ** attempt + Math.floor(Math.random() * 25));

          continue;
        }

        throw error;
      }
    }

    return result as T;
  } finally {
    await session.endSession();
  }
}
