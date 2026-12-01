import { useState } from "react";
import { PackageSearch, ShoppingCart } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { CardsSkeleton } from "@/components/common/loading";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/customer/cart-context";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useProducts } from "@/hooks/use-products";
import { getErrorMessage } from "@/lib/utils";
import { ProductCard } from "@/features/products/components/product-card";

export function CustomerProductsPage() {
  const [searchParams] = useSearchParams();
  const { itemCount } = useCart();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);

  const debouncedSearch = useDebouncedValue(search, 350);

  const { data, isLoading, isError, error, refetch } = useProducts({
    search: debouncedSearch,
    sort: "newest",
    status: "active",
    page,
    limit,
  });

  const resetFilters = () => {
    setSearch("");
    setPage(1);
  };

  const products = data?.items ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Shop products"
        description="Browse products from wholesalers across the marketplace."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/customer/cart">
              <ShoppingCart />
              Cart ({itemCount})
            </Link>
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        placeholder="Search products…"
        className="sm:max-w-xs"
        ariaLabel="Search products"
      />

      {isError ? (
        <ErrorState
          message={getErrorMessage(error, "Unable to load products.")}
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <CardsSkeleton count={8} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No products found"
          description="Try a different search term or clear your search."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Clear search
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {data?.meta ? (
        <Pagination
          meta={data.meta}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      ) : null}
    </div>
  );
}
