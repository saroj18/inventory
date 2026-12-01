export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: PaginationMeta;
}

export type SortOrder = "asc" | "desc";
