import { Writable } from 'node:stream';
import pino from 'pino';
import { config } from '../config/env.js';

let pendingLog = '';

const prettyJsonDestination =
  config.env === 'production'
    ? undefined
    : new Writable({
        write(chunk, _encoding, callback) {
          pendingLog += chunk.toString();

          const lines = pendingLog.split('\n');

          pendingLog = lines.pop() ?? '';

          try {
            const formatted = lines
              .filter(Boolean)
              .map((line) => `${JSON.stringify(JSON.parse(line), null, 2)}\n`)
              .join('\n');

            if (formatted) {
              process.stdout.write(`${formatted}\n`);
            }

            callback();
          } catch (error) {
            callback(
              error instanceof Error
                ? error
                : new Error('Failed to format structured log output'),
            );
          }
        },
        final(callback) {
          if (!pendingLog) {
            callback();

            return;
          }

          try {
            process.stdout.write(
              `${JSON.stringify(JSON.parse(pendingLog), null, 2)}\n\n`,
            );

            callback();
          } catch (error) {
            callback(
              error instanceof Error
                ? error
                : new Error('Failed to format structured log output'),
            );
          }
        },
      });

export const logger = pino(
  {
    level: config.logLevel,
    timestamp: pino.stdTimeFunctions.isoTime,
    base: { service: 'inventory-order-api', env: config.env },
    redact: {
      paths: [
        'password',
        'passwordHash',
        'currentPassword',
        'newPassword',
        'refreshToken',
        'accessToken',
        'token',
        'activationToken',
        'passwordResetToken',
        'req.headers.authorization',
        'req.headers.cookie',
        'req.query.token',
        'req.body.password',
        'req.body.currentPassword',
        'req.body.newPassword',
        'req.body.refreshToken',
        'req.body.token',
      ],
      censor: '[REDACTED]',
    },
  },
  prettyJsonDestination,
);
