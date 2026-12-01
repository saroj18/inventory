import { normalizeList, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { cleanParams } from "@/lib/query-params";
import type { PaginatedResult } from "@/types/api";
import type { Customer } from "@/types/customer";
import type { UserListParams } from "@/types/user";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

/**
 * Wholesaler-scoped customer directory. The backend must only return customers
 * that have interacted with the authenticated wholesaler.
 */
export const customerService = {
  async list(params: UserListParams = {}): Promise<PaginatedResult<Customer>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get("/customers", {
      params: cleanParams({ search: params.search, page, limit }),
    });
    return normalizeList<Customer>(response.data, { page, limit });
  },

  async getById(id: string): Promise<Customer> {
    const response = await api.get(`/customers/${id}`);
    return unwrapEnvelope<Customer>(response.data);
  },
};
