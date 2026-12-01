import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useProducts } from "@/hooks/use-products";
import { getErrorMessage } from "@/lib/utils";
import { ProductsTable } from "@/features/products/components/products-table";

export function AdminProductsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  const debouncedSearch = useDebouncedValue(search, 350);

  const { data, isLoading, isError, error, refetch } = useProducts({
    search: debouncedSearch,
    sort: "newest",
    status: "all",
    page: 1,
    limit: 12,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Product management"
        description="Browse every product listed across all wholesalers."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search products or SKU…"
          className="sm:max-w-xs"
          ariaLabel="Search products"
        />
      </div>

      <ProductsTable
        products={data?.items ?? []}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getErrorMessage(error, "Unable to load products.")}
        onRetry={() => void refetch()}
        showWholesaler
        onRowClick={(product) => navigate(`/admin/products/${product._id}`)}
      />

    </div>
  );
}
