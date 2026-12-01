import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { inventoryService } from "@/services/inventory.service";
import type {
  InventoryListParams,
  InventoryTransactionParams,
  StockAdjustmentInput,
} from "@/types/inventory";

export function useInventory(params: InventoryListParams) {
  return useQuery({
    queryKey: queryKeys.inventory.list(params),
    queryFn: () => inventoryService.list(params),
  });
}

export function useInventoryTransactions(params: InventoryTransactionParams) {
  return useQuery({
    queryKey: queryKeys.inventory.transactions(params),
    queryFn: () => inventoryService.transactions(params),
  });
}

function invalidateInventory(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.reports.wholesalerDashboard });
  void queryClient.invalidateQueries({ queryKey: queryKeys.reports.wholesalerReport });
}

export function useAddStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, input }: { productId: string; input: StockAdjustmentInput }) =>
      inventoryService.addStock(productId, input),
    onSuccess: () => invalidateInventory(queryClient),
  });
}

export function useReduceStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, input }: { productId: string; input: StockAdjustmentInput }) =>
      inventoryService.reduceStock(productId, input),
    onSuccess: () => invalidateInventory(queryClient),
  });
}
