import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoryService } from "@/services/category.service";
import type {
  CategoryListParams,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/services/category.service";
import { queryKeys } from "@/lib/query-keys";

export function useCategoryCategories() {
  return useQuery({
    queryKey: queryKeys.categories.active,
    queryFn: async () => {
      const result = await categoryService.list({
        isActive: true,
        page: 1,
        limit: 100,
      });
      return result.items;
    },
    staleTime: 5 * 60_000,
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: queryKeys.categories.detail(id),
    queryFn: () => categoryService.getById(id),
    enabled: Boolean(id),
  });
}

export function useCategories(
  params: CategoryListParams & { category?: string; status?: string } = {},
) {
  const { category, status, ...listParams } = params;

  return useQuery({
    queryKey: queryKeys.categories.list(params),
    queryFn: () =>
      categoryService.list({
        ...listParams,
        parentId:
          category && category !== "all" ? category : listParams.parentId,
        isActive:
          status === "active"
            ? true
            : status === "inactive"
              ? false
              : listParams.isActive,
      }),
    staleTime: 5 * 60_000,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryInput) => categoryService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.categories.all,
      });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpdateCategoryInput }) =>
      categoryService.update(id, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.categories.all,
      });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoryService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.categories.all,
      });
    },
  });
}
