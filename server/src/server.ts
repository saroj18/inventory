import { config } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { app } from './app.js';
import { logger } from './utils/logger.js';

async function start(): Promise<void> {
  await connectDatabase();

  const server = app.listen(config.port, () => {
    logger.info(
      {
        event: 'server.listening',
        port: config.port,
        env: config.env,
        apiPrefix: config.apiPrefix,
      },
      'API server listening',
    );
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info({ event: 'server.shutdown', signal }, 'Shutting down server');

    server.close(async () => {
      await disconnectDatabase();

      process.exit(0);
    });
  };

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });

  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });

  process.on('unhandledRejection', (reason) => {
    logger.error(
      { event: 'process.unhandled_rejection', err: reason },
      'Unhandled promise rejection',
    );
  });
}

start().catch((error: unknown) => {
  logger.fatal(
    { event: 'server.startup_failed', err: error },
    'Failed to start server',
  );

  process.exit(1);
});
