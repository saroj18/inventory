import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { EmptyState } from "@/components/common/empty-state";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useInventory, useInventoryTransactions } from "@/hooks/use-inventory";
import { formatDateTime, getErrorMessage } from "@/lib/utils";
import type {
  InventoryItem,
  InventoryTransactionType,
} from "@/types/inventory";
import { InventoryTable } from "@/features/wholesaler/components/inventory-table";
import { StockAdjustDialog } from "@/features/wholesaler/components/stock-adjust-dialog";

interface TransactionMeta {
  label: string;
  variant: BadgeProps["variant"];
  positive: boolean;
}

const TX_META: Record<InventoryTransactionType, TransactionMeta> = {
  add: { label: "Added", variant: "success", positive: true },
  restock: { label: "Restocked", variant: "success", positive: true },
  reduce: { label: "Reduced", variant: "warning", positive: false },
  order: { label: "Order", variant: "info", positive: false },
  adjust: { label: "Adjusted", variant: "secondary", positive: true },
  correction: { label: "Correction", variant: "secondary", positive: false },
};

export function WholesalerInventoryPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [lowStock, setLowStock] = useState(searchParams.get("lowStock") === "1");
  const [dialogItem, setDialogItem] = useState<InventoryItem | null>(null);
  const [dialogMode, setDialogMode] = useState<"add" | "reduce">("add");

  const debouncedSearch = useDebouncedValue(search, 350);

  const inventoryQuery = useInventory({
    search: debouncedSearch,
    lowStock: lowStock || undefined,
    page: 1,
    limit: 10,
  });

  const transactionsQuery = useInventoryTransactions({ page: 1, limit: 8 });

  const openDialog = (item: InventoryItem, mode: "add" | "reduce") => {
    setDialogItem(item);
    setDialogMode(mode);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory"
        description="Track stock levels, restock products and review adjustments."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/wholesaler/products">Manage products</Link>
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search inventory by product or SKU…"
          className="sm:max-w-xs"
          ariaLabel="Search inventory"
        />
        <div className="flex items-center gap-2">
          <Switch id="low-stock-only" checked={lowStock} onCheckedChange={setLowStock} />
          <Label htmlFor="low-stock-only" className="text-sm text-muted-foreground">
            Low stock only
          </Label>
        </div>
      </div>

      <InventoryTable
        items={inventoryQuery.data?.items ?? []}
        isLoading={inventoryQuery.isLoading}
        isError={inventoryQuery.isError}
        errorMessage={getErrorMessage(inventoryQuery.error, "Unable to load inventory.")}
        onRetry={() => void inventoryQuery.refetch()}
        onAdd={(item) => openDialog(item, "add")}
        onReduce={(item) => openDialog(item, "reduce")}
      />

      <Card>
        <CardHeader>
          <CardTitle>Stock activity</CardTitle>
          <CardDescription>Most recent inventory transactions.</CardDescription>
        </CardHeader>
        <CardContent>
          {transactionsQuery.isLoading ? (
            <div className="space-y-2">
              <div className="h-12 w-full animate-pulse rounded bg-muted" />
              <div className="h-12 w-full animate-pulse rounded bg-muted" />
              <div className="h-12 w-full animate-pulse rounded bg-muted" />
            </div>
          ) : transactionsQuery.isError ? (
            <p className="text-sm text-muted-foreground">
              {getErrorMessage(transactionsQuery.error, "Unable to load transactions.")}
            </p>
          ) : transactionsQuery.data && transactionsQuery.data.items.length > 0 ? (
            <ul className="divide-y">
              {transactionsQuery.data.items.map((transaction) => {
                const meta = TX_META[transaction.type] ?? {
                  label: transaction.type,
                  variant: "secondary",
                  positive: transaction.quantity >= 0,
                };
                return (
                  <li
                    key={transaction._id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                        <span className="truncate text-sm font-medium text-foreground">
                          {transaction.product?.name ?? "Product"}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {transaction.note ? `${transaction.note} · ` : ""}
                        {formatDateTime(transaction.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className={
                          meta.positive
                            ? "text-sm font-semibold text-success"
                            : "text-sm font-semibold text-destructive"
                        }
                      >
                        {meta.positive ? "+" : "-"}
                        {Math.abs(transaction.quantity)}
                      </p>
                      {transaction.previousStock !== undefined &&
                      transaction.newStock !== undefined ? (
                        <p className="text-xs text-muted-foreground">
                          {transaction.previousStock} → {transaction.newStock}
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              title="No stock activity"
              description="Stock adjustments and order deductions will appear here."
              className="py-10"
            />
          )}
        </CardContent>
      </Card>

      <StockAdjustDialog
        item={dialogItem}
        mode={dialogMode}
        open={Boolean(dialogItem)}
        onOpenChange={(open) => {
          if (!open) setDialogItem(null);
        }}
      />
    </div>
  );
}
