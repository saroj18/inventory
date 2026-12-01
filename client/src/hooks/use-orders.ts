import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { orderService } from "@/services/order.service";
import type {
  CreateOrderInput,
  OrderListParams,
  UpdateOrderStatusInput,
} from "@/types/order";

export function useOrders(params: OrderListParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.orders.list(params),
    queryFn: () => orderService.list(params),
    enabled: options?.enabled ?? true,
  });
}

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id ?? ""),
    queryFn: () => orderService.getById(id as string),
    enabled: Boolean(id),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOrderInput) => orderService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateOrderStatusInput }) =>
      orderService.updateStatus(id, input),
    onSuccess: (_order, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.orders.detail(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.wholesalerDashboard });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.wholesalerReport });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      orderService.cancel(id, reason),
    onSuccess: (_order, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.orders.detail(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports.wholesalerDashboard });
    },
  });
}
