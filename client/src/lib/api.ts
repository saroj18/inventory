import type { PaginatedResult, PaginationMeta } from "@/types/api";

export type UnknownRecord = Record<string, unknown>;

export function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Many Express APIs wrap responses in `{ success, message, data }`.
 * This unwraps a single envelope while remaining tolerant of raw payloads.
 */
export function unwrapEnvelope<T>(payload: unknown): T {
  if (isRecord(payload)) {
    if ("body" in payload) {
      const body = payload.body;
      if (isRecord(body) && "data" in body && !("items" in body)) {
        return body.data as T;
      }
      return body as T;
    }
    if ("data" in payload && !("items" in payload)) {
      return payload.data as T;
    }
  }
  return payload as T;
}

function pickMeta(source: UnknownRecord, fallback: { page: number; limit: number }, count: number): PaginationMeta {
  const meta = isRecord(source.meta)
    ? source.meta
    : isRecord(source.pagination)
      ? source.pagination
      : source;

  const limit = Number(meta.limit ?? meta.perPage ?? meta.pageSize ?? fallback.limit) || fallback.limit;
  const total = Number(meta.total ?? meta.totalItems ?? meta.count ?? count) || count;
  const page = Number(meta.page ?? meta.currentPage ?? fallback.page) || fallback.page;
  const totalPages =
    Number(meta.totalPages ?? meta.pages) || Math.max(1, Math.ceil(total / Math.max(1, limit)));

  return { page, limit, total, totalPages };
}

const LIST_KEYS = ["items", "results", "docs", "records", "data"] as const;

/**
 * Normalizes the common paginated shapes a REST backend might return:
 * - `{ data: [...], meta }`
 * - `{ data: { items, meta } }`
 * - `{ items, pagination }`
 * - a raw array
 */
export function normalizeList<T>(
  payload: unknown,
  fallback: { page: number; limit: number },
): PaginatedResult<T> {
  let root: unknown = payload;
  if (isRecord(root) && "data" in root && !Array.isArray(root.items)) {
    root = root.data;
  }

  if (Array.isArray(root)) {
    const items = root as T[];
    return {
      items,
      meta: {
        page: fallback.page,
        limit: fallback.limit,
        total: items.length,
        totalPages: Math.max(1, Math.ceil(items.length / Math.max(1, fallback.limit))),
      },
    };
  }

  if (isRecord(root)) {
    const candidateKey = LIST_KEYS.find((key) => Array.isArray(root[key]));
    const items = (candidateKey ? (root[candidateKey] as T[]) : []) ?? [];
    return { items, meta: pickMeta(root, fallback, items.length) };
  }

  return {
    items: [],
    meta: { page: fallback.page, limit: fallback.limit, total: 0, totalPages: 1 },
  };
}

export function toArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  return normalizeList<T>(payload, { page: 1, limit: 100 }).items;
}
