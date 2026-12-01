import { normalizeList, toArray, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { cleanParams } from "@/lib/query-params";
import type { PaginatedResult } from "@/types/api";
import type { Product, ProductInput, ProductListParams } from "@/types/product";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;

export const productService = {
  async list(params: ProductListParams = {}): Promise<PaginatedResult<Product>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get("/products", {
      params: cleanParams({
        search: params.search,
        category: params.category,
        wholesalerId: params.wholesalerId,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        sort: params.sort,
        status: params.status,
        page,
        limit,
      }),
    });
    return normalizeList<Product>(response.data, { page, limit });
  },

  async getById(id: string): Promise<Product> {
    const response = await api.get(`/products/${id}`);
    return unwrapEnvelope<Product>(response.data);
  },

  async create(input: ProductInput): Promise<Product> {
    const response = await api.post("/products", input);
    return unwrapEnvelope<Product>(response.data);
  },

  async update(id: string, input: ProductInput): Promise<Product> {
    const response = await api.patch(`/products/${id}`, input);
    return unwrapEnvelope<Product>(response.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },

  async categories(): Promise<string[]> {
    const response = await api.get("/products/categories");
    return toArray<string>(response.data).filter((category) => typeof category === "string");
  },
};
