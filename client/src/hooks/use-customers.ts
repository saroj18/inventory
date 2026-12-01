import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { customerService } from "@/services/customer.service";
import type { UserListParams } from "@/types/user";

export function useCustomers(params: UserListParams) {
  return useQuery({
    queryKey: queryKeys.customers.list(params),
    queryFn: () => customerService.list(params),
  });
}

export function useCustomer(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.customers.detail(id ?? ""),
    queryFn: () => customerService.getById(id as string),
    enabled: Boolean(id),
  });
}
