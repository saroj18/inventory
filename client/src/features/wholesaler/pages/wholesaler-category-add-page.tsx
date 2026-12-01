import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCategoryCategories, useCategories } from "@/hooks/use-categories";
import { getErrorMessage } from "@/lib/utils";
import { ProductsTable } from "@/features/products/components/products-table";
import type { Category } from "@/types/category";

const CATEGORY_FILTER_OPTIONS = [
  { value: "all", label: "All categories" },
];

export function WholesalerCategoryAddPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  const debouncedSearch = useDebouncedValue(search, 350);
  const categoriesQuery = useCategoryCategories();

  const { data, isLoading, isError, error, refetch } = useCategories({
    search: debouncedSearch,
    page: 1,
    limit: 12,
  });

  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...(Array.isArray(data)
      ? data
          .filter((cat): cat is Object => cat.isActive === true)
          .map((cat) => ({ value: cat._id, label: cat.name }))
      : []),
  ];

  const columns = [
    {
      key: "name",
      header: "Category Name",
      cell: (cat: any) => (
        <div style={{ fontWeight: "500" }}>{cat.name}</div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      cell: (cat: any) => (
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            style={{
              padding: "0.25rem 0.5rem",
              backgroundColor: " #3b82f6",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "0.75rem",
            }}
          >
            Edit
          </button>
          <button
            style={{
              padding: "0.25rem 0.5rem",
              backgroundColor: "ef4444",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "0.75rem",
            }}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Category management"
        description="Add and manage product categories."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search categories…"
          className="sm:max-w-xs"
          ariaLabel="Search categories"
        />
        <FilterSelect
          value="all"
          onChange={() => {}}
          options={categoryOptions}
          placeholder="Category"
          ariaLabel="Filter by category"
        />
      </div>

      <div className="space-y-5">
        <ProductsTable
          products={data?.items ?? []}
          isLoading={isLoading}
          isError={isError}
          errorMessage={getErrorMessage(error, "Unable to load categories.")}
          onRetry={() => void refetch()}
          showWholesaler={false}
        />

        <div>
          <a
            href="/wholesaler/products/new"
            style={{
              display: "inline-block",
              marginTop: "1rem",
              padding: "0.5rem 1rem",
              backgroundColor: " #3b82f6",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "0.875rem",
              textDecoration: "none",
            }}
          >
            Add New Product
          </a>
        </div>
      </div>
    </div>
  );
}