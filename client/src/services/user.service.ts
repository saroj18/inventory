import { normalizeList, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { cleanParams } from "@/lib/query-params";
import type { PaginatedResult } from "@/types/api";
import type { User, UserListParams, UserRole } from "@/types/user";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const API_ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  wholesaler: "Wholesaler",
  customer: "Customer",
};

export const userService = {
  async list(params: UserListParams = {}): Promise<PaginatedResult<User>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get("/users", {
      params: cleanParams({
        search: params.search,
        role:
          params.role && params.role !== "all"
            ? API_ROLE_LABELS[params.role]
            : undefined,
        status: params.status,
        page,
        limit,
      }),
    });
    return normalizeList<User>(response.data, { page, limit });
  },

  async getById(id: string): Promise<User> {
    const response = await api.get(`/users/${id}`);
    return unwrapEnvelope<User>(response.data);
  },

  async setActive(id: string, isActive: boolean): Promise<User> {
    const response = await api.patch(`/users/${id}/status`, { isActive });
    return unwrapEnvelope<User>(response.data);
  },
};
