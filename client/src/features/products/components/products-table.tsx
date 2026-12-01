import type * as React from "react";
import { DataTable, type DataTableColumn } from "@/components/common/data-table";
import { StockBadge } from "@/components/common/status-badge";
import { ProductThumb } from "@/features/products/components/product-thumb";
import {
  getLowStockThreshold,
  getProductImage,
  getProductStock,
  getWholesalerName,
} from "@/features/products/product-utils";
import { formatCurrency } from "@/lib/utils";
import type { Product } from "@/types/product";

interface ProductsTableProps {
  products: Product[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onRowClick?: (product: Product) => void;
  showWholesaler?: boolean;
  actions?: (product: Product) => React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  skeletonRows?: number;
}

export function ProductsTable({
  products,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onRowClick,
  showWholesaler = false,
  actions,
  emptyTitle = "No products found",
  emptyDescription = "Try adjusting your search or filters.",
  emptyAction,
  skeletonRows,
}: ProductsTableProps) {
  const columns: DataTableColumn<Product>[] = [
    {
      key: "product",
      header: "Product",
      cell: (product) => (
        <div className="flex items-center gap-3">
          <ProductThumb
            src={getProductImage(product)}
            alt={product.name}
            className="size-10 shrink-0 rounded-md border"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
            <p className="text-xs text-muted-foreground">{product.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      hideBelow: "md",
      cell: (product) => (
        <span className="text-sm text-muted-foreground">{product.category}</span>
      ),
    },
  ];

  if (showWholesaler) {
    columns.push({
      key: "wholesaler",
      header: "Wholesaler",
      hideBelow: "lg",
      cell: (product) => (
        <span className="text-sm text-muted-foreground">{getWholesalerName(product)}</span>
      ),
    });
  }

  columns.push(
    {
      key: "stock",
      header: "Stock",
      cell: (product) => (
        <StockBadge
          stock={getProductStock(product)}
          threshold={getLowStockThreshold(product)}
        />
      ),
    },
    {
      key: "price",
      header: "Price",
      headerClassName: "text-right",
      className: "text-right",
      cell: (product) => (
        <span className="text-sm font-medium text-foreground">
          {formatCurrency(product.price)}
        </span>
      ),
    },
  );

  if (actions) {
    columns.push({
      key: "actions",
      header: "",
      headerClassName: "w-12",
      className: "text-right",
      cell: (product) => <div className="flex justify-end">{actions(product)}</div>,
    });
  }

  return (
    <DataTable
      columns={columns}
      data={products}
      getRowId={(product) => product._id}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      onRetry={onRetry}
      onRowClick={onRowClick}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
      skeletonRows={skeletonRows}
    />
  );
}
