import { useState } from "react";
import { Eye } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { AccountStatusBadge } from "@/components/common/status-badge";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCustomers } from "@/hooks/use-customers";
import { formatDate, formatNumber, getErrorMessage, getInitials } from "@/lib/utils";
import type { Customer } from "@/types/customer";
import { CustomerDetailDialog } from "@/features/wholesaler/components/customer-detail-dialog";

export function WholesalerCustomersPage() {
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const debouncedSearch = useDebouncedValue(search, 350);

  const { data, isLoading, isError, error, refetch } = useCustomers({
    search: debouncedSearch,
    page: 1,
    limit: 10,
  });
  const columns: DataTableColumn<Customer>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (customer) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback>{getInitials(customer.userId.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {customer.userId.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {customer.userId.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "orders",
      header: "Total orders",
      cell: (customer) => (
        <span className="text-sm text-muted-foreground">
          {formatNumber(customer.totalOrders ?? 0)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (customer) => (
        <AccountStatusBadge isActive={customer.userId.isActive} />
      ),
    },
    {
      key: "joined",
      header: "Joined",
      hideBelow: "lg",
      cell: (customer) => (
        <span className="text-sm text-muted-foreground">{formatDate(customer.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      cell: (customer) => (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSelectedCustomer(customer)}
            aria-label={`View ${customer.userId.name}`}
          >
            <Eye />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        description="People who have ordered from your store."
      />

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search customers by name or email…"
        className="sm:max-w-xs"
        ariaLabel="Search customers"
      />

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        getRowId={(customer) => customer._id}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getErrorMessage(error, "Unable to load customers.")}
        onRetry={() => void refetch()}
        onRowClick={setSelectedCustomer}
        emptyTitle="No customers yet"
        emptyDescription="Customers who place orders with your store will appear here."
      />

      <CustomerDetailDialog
        customer={selectedCustomer}
        open={Boolean(selectedCustomer)}
        onOpenChange={(open) => {
          if (!open) setSelectedCustomer(null);
        }}
      />
    </div>
  );
}
