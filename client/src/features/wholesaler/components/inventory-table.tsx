import { Minus, Plus } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/common/data-table";
import { StockBadge } from "@/components/common/status-badge";
import { Button } from "@/components/ui/button";
import { ProductThumb } from "@/features/products/components/product-thumb";
import { formatDate } from "@/lib/utils";
import type { InventoryItem } from "@/types/inventory";

interface InventoryTableProps {
  items: InventoryItem[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onAdd: (item: InventoryItem) => void;
  onReduce: (item: InventoryItem) => void;
}

export function InventoryTable({
  items,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onAdd,
  onReduce,
}: InventoryTableProps) {
  const columns: DataTableColumn<InventoryItem>[] = [
    {
      key: "product",
      header: "Product",
      cell: (item) => (
        <div className="flex items-center gap-3">
          <ProductThumb
            src={item.product?.images?.find(Boolean)}
            alt={item.product?.name ?? "Product"}
            className="size-10 shrink-0 rounded-md border"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {item.product?.name ?? "Unknown product"}
            </p>
            <p className="text-xs text-muted-foreground">
              {item.product?.sku ?? item.productId}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      cell: (item) => (
        <StockBadge stock={item.stock} threshold={item.lowStockThreshold} />
      ),
    },
    {
      key: "reserved",
      header: "Reserved",
      hideBelow: "md",
      cell: (item) => (
        <span className="text-sm text-muted-foreground">{item.reserved ?? 0}</span>
      ),
    },
    {
      key: "available",
      header: "Available",
      cell: (item) => (
        <span className="text-sm font-medium text-foreground">
          {item.available ?? item.stock}
        </span>
      ),
    },
    {
      key: "updated",
      header: "Updated",
      hideBelow: "lg",
      cell: (item) => (
        <span className="text-sm text-muted-foreground">{formatDate(item.updatedAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      cell: (item) => {
        const available = item.available ?? item.stock;
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => onAdd(item)}
              aria-label={`Add stock for ${item.product?.name ?? "product"}`}
            >
              <Plus />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => onReduce(item)}
              disabled={available <= 0}
              aria-label={`Reduce stock for ${item.product?.name ?? "product"}`}
            >
              <Minus />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={items}
      getRowId={(item) => item._id ?? item.productId}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle="No inventory records"
      emptyDescription="Inventory will appear here once products are added."
    />
  );
}
