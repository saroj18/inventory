import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import type { Category } from "@/types/category";
import { wholesalerCategoryService } from "@/services/wholesaler-category.service";
import { cleanParams } from "@/lib/query-params";

export interface WholesalerCategoryListParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export function useWholeaserCategoryCategories(params: {
  search?: string;
  isActive?: string;
  page?: number;
  limit?: number;
}) {
  const { search, isActive, page = 1, limit = 12 } = params;
  const queryKey = ["wholesaler-categories", search, isActive, page, limit];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const response = await wholesalerCategoryService.list({
        search,
        isActive: isActive === "active",
        page,
        limit,
      });
      return {
        items: response.items,
        meta: response.meta,
      };
    },
    staleTime: 5 * 60_000,
    retry: false,
  });
}

export function useWholesalerCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; parentId?: string }) =>
      wholesalerCategoryService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wholesaler-categories"] });
    },
  });
}

export function useWholesalerUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: { name?: string; parentId?: string; isActive?: boolean };
    }) => wholesalerCategoryService.update(id, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wholesaler-categories"] });
    },
  });
}

export function useWholesalerDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => wholesalerCategoryService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wholesaler-categories"] });
    },
  });
}