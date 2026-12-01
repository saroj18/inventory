import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useOrders } from "@/hooks/use-orders";
import { ORDER_STATUSES, ORDER_STATUS_META, PAGE_SIZE } from "@/lib/constants";
import { getErrorMessage } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";
import { OrdersTable } from "@/features/orders/components/orders-table";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...ORDER_STATUSES.map((status) => ({
    value: status,
    label: ORDER_STATUS_META[status].label,
  })),
];

export function WholesalerOrdersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");

  const debouncedSearch = useDebouncedValue(search, 350);

  const { data, isLoading, isError, error, refetch } = useOrders({
    search: debouncedSearch,
    status,
    page: 1,
    limit: PAGE_SIZE,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Orders"
        description="Track and fulfil orders placed with your store."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by order number or customer…"
          className="sm:max-w-xs"
          ariaLabel="Search orders"
        />
        <FilterSelect
          value={status}
          onChange={(value) => setStatus(value as OrderStatus | "all")}
          options={STATUS_OPTIONS}
          placeholder="Status"
          ariaLabel="Filter by order status"
        />
      </div>

      <OrdersTable
        orders={data?.items ?? []}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getErrorMessage(error, "Unable to load orders.")}
        onRetry={() => void refetch()}
        onRowClick={(order) => navigate(`/wholesaler/orders/${order._id}`)}
        showCustomer
      />

    </div>
  );
}
