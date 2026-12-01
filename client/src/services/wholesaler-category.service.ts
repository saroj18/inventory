import { normalizeList, unwrapEnvelope } from '@/lib/api';
import { api } from '@/lib/axios';
import type { PaginatedResult } from '@/types/api';
import type { Category } from '@/types/category';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;

export const wholesalerCategoryService = {
  async list(
    params: {
      page?: number;
      limit?: number;
      search?: string;
      isActive?: boolean;
    } = {}
  ): Promise<PaginatedResult<Category>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get(`/categories`, {
      params: {
        search: params.search,
        isActive: params.isActive,
        page,
        limit,
      },
    });
    return normalizeList<Category>(response.data, { page, limit });
  },

  async getById(id: string): Promise<Category> {
    const response = await api.get(`/categories/${id}`);
    return unwrapEnvelope<Category>(response.data);
  },

  async create(input: { name: string; parentId?: string }): Promise<Category> {
    const response = await api.post(`/categories`, input);
    return unwrapEnvelope<Category>(response.data);
  },

  async update(
    id: string,
    input: { name?: string; parentId?: string; isActive?: boolean }
  ): Promise<Category> {
    const response = await api.patch(`/categories/${id}`, input);
    return unwrapEnvelope<Category>(response.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },
};
