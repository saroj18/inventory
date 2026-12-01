import { normalizeList, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { cleanParams } from "@/lib/query-params";
import type { PaginatedResult } from "@/types/api";
import type {
  InventoryItem,
  InventoryListParams,
  InventoryTransaction,
  InventoryTransactionParams,
  StockAdjustmentInput,
} from "@/types/inventory";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const inventoryService = {
  async list(params: InventoryListParams = {}): Promise<PaginatedResult<InventoryItem>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get("/inventory", {
      params: cleanParams({
        search: params.search,
        lowStock: params.lowStock,
        page,
        limit,
      }),
    });
    return normalizeList<InventoryItem>(response.data, { page, limit });
  },

  async transactions(
    params: InventoryTransactionParams = {},
  ): Promise<PaginatedResult<InventoryTransaction>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get("/inventory/transactions", {
      params: cleanParams({
        productId: params.productId,
        type: params.type,
        page,
        limit,
      }),
    });
    return normalizeList<InventoryTransaction>(response.data, { page, limit });
  },

  async addStock(productId: string, input: StockAdjustmentInput): Promise<InventoryItem> {
    const response = await api.post(`/inventory/${productId}/add-stock`, input);
    return unwrapEnvelope<InventoryItem>(response.data);
  },

  async reduceStock(productId: string, input: StockAdjustmentInput): Promise<InventoryItem> {
    const response = await api.post(`/inventory/${productId}/reduce-stock`, input);
    return unwrapEnvelope<InventoryItem>(response.data);
  },
};
