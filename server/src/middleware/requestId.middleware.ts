import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

export const requestIdMiddleware: RequestHandler = (req, res, next): void => {
  const incoming = req.header('x-request-id');

  const requestId =
    incoming && incoming.length <= 128 ? incoming : randomUUID();

  req.requestId = requestId;

  res.setHeader('x-request-id', requestId);

  next();
};
