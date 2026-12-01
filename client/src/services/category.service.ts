import { normalizeList, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { cleanParams } from "@/lib/query-params";
import type { PaginatedResult, PaginationMeta } from "@/types/api";
import type { Category } from "@/types/category";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;

export interface CategoryListParams {
  page?: number;
  limit?: number;
  search?: string;
  parentId?: string;
  isActive?: boolean;
}

export interface CreateCategoryInput {
  name: string;
  description?: string;
  imageUrl?: string;
  parentId?: string;
  isActive?: boolean;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>;

function normalizeCategoryList(
  payload: unknown,
  page: number,
  limit: number,
): PaginatedResult<Category> {
  const result = normalizeList<Category>(payload, { page, limit });

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("meta" in payload) ||
    typeof payload.meta !== "object" ||
    payload.meta === null
  ) {
    return result;
  }

  const meta = payload.meta as Partial<PaginationMeta>;
  return {
    ...result,
    meta: {
      page: meta.page ?? result.meta.page,
      limit: meta.limit ?? result.meta.limit,
      total: meta.total ?? result.meta.total,
      totalPages: meta.totalPages ?? result.meta.totalPages,
    },
  };
}

export const categoryService = {
  async list(
    params: CategoryListParams = {},
  ): Promise<PaginatedResult<Category>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get("/categories", {
      params: cleanParams({
        search: params.search,
        parentId: params.parentId,
        isActive: params.isActive,
        page,
        limit,
      }),
    });

    return normalizeCategoryList(response.data, page, limit);
  },

  async getById(id: string): Promise<Category> {
    const response = await api.get(`/categories/${id}`);
    return unwrapEnvelope<Category>(response.data);
  },

  async create(input: CreateCategoryInput): Promise<Category> {
    const response = await api.post("/categories", input);
    return unwrapEnvelope<Category>(response.data);
  },

  async update(id: string, input: UpdateCategoryInput): Promise<Category> {
    const response = await api.patch(`/categories/${id}`, input);
    return unwrapEnvelope<Category>(response.data);
  },

  async remove(id: string): Promise<Category> {
    const response = await api.delete(`/categories/${id}`);
    return unwrapEnvelope<Category>(response.data);
  },
};
