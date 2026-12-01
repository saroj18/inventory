import { useState } from "react";
import { MoreHorizontal, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  useDeleteProduct,
  useProducts,
} from "@/hooks/use-products";
import { getErrorMessage } from "@/lib/utils";
import type { Product } from "@/types/product";
import { ProductsTable } from "@/features/products/components/products-table";

export function WholesalerProductsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const debouncedSearch = useDebouncedValue(search, 350);
  const deleteProduct = useDeleteProduct();

  const { data, isLoading, isError, error, refetch } = useProducts({
    search: debouncedSearch,
    sort: "newest",
    status: "all",
    page: 1,
    limit: 10,
  });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct.mutateAsync(deleteTarget._id);
      toast.success(`${deleteTarget.name} deleted`);
      setDeleteTarget(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Unable to delete product."));
    }
  };

  const renderActions = (product: Product) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${product.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => navigate(`/wholesaler/products/${product._id}`)}>
          <Package />
          View details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate(`/wholesaler/products/${product._id}/edit`)}>
          <Pencil />
          Edit product
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget(product)}>
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Products"
        description="Manage your catalog, pricing and availability."
        actions={
          <Button asChild size="sm">
            <Link to="/wholesaler/products/new">
              <Plus />
              Add product
            </Link>
          </Button>
        }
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
        onRowClick={(product) => navigate(`/wholesaler/products/${product._id}`)}
        actions={renderActions}
        emptyTitle="No products yet"
        emptyDescription="Create your first product to start selling."
        emptyAction={
          <Button asChild size="sm">
            <Link to="/wholesaler/products/new">
              <Plus />
              Add product
            </Link>
          </Button>
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete product"
        description={
          deleteTarget ? (
            <span>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">{deleteTarget.name}</span>? This
              action cannot be undone.
            </span>
          ) : null
        }
        confirmLabel="Delete"
        destructive
        isLoading={deleteProduct.isPending}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
