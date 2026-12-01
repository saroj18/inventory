import type { Request } from 'express';
import type { RequestMeta } from '../modules/audit-logs/auditLog.service.js';

export function getRequestMeta(req: Request): RequestMeta {
  return { ip: req.ip, userAgent: req.header('user-agent') ?? '' };
}
