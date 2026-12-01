import type { Request } from 'express';

export interface Pagination {
  page: number;
  limit: number;
  skip: number;
}

export function getPagination(page?: unknown, limit?: unknown): Pagination {
  const parsedPage = Number(page ?? 1);

  const parsedLimit = Number(limit ?? 20);

  const safePage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const safeLimit =
    Number.isInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 20;

  return { page: safePage, limit: safeLimit, skip: (safePage - 1) * safeLimit };
}

export function getPaginationMeta(total: number, page: number, limit: number) {
  const totalPages = Math.ceil(total / limit);

  return { page, limit, total, totalPages, hasNext: page < totalPages };
}

export function getQuery(req: Request): Record<string, unknown> {
  return req.query as Record<string, unknown>;
}
