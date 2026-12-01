import type * as React from "react";
import { DataTable, type DataTableColumn } from "@/components/common/data-table";
import { OrderStatusBadge } from "@/components/common/status-badge";
import {
  getOrderCustomerName,
  getOrderItemCount,
  getOrderReference,
  getOrderTotal,
} from "@/features/orders/order-utils";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order } from "@/types/order";

interface OrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onRowClick?: (order: Order) => void;
  showCustomer?: boolean;
  actions?: (order: Order) => React.ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function OrdersTable({
  orders,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onRowClick,
  showCustomer = true,
  actions,
  emptyTitle = "No orders yet",
  emptyDescription = "Orders will appear here as they are placed.",
  emptyAction,
}: OrdersTableProps) {
  const columns: DataTableColumn<Order>[] = [
    {
      key: "reference",
      header: "Order",
      cell: (order) => (
        <div>
          <p className="text-sm font-medium text-foreground">#{getOrderReference(order)}</p>
          <p className="text-xs text-muted-foreground">
            {getOrderItemCount(order)} {getOrderItemCount(order) === 1 ? "item" : "items"}
          </p>
        </div>
      ),
    },
  ];

  if (showCustomer) {
    columns.push({
      key: "customer",
      header: "Customer",
      hideBelow: "sm",
      cell: (order) => (
        <span className="text-sm text-muted-foreground">{getOrderCustomerName(order)}</span>
      ),
    });
  }

  columns.push(
    {
      key: "date",
      header: "Placed",
      hideBelow: "md",
      cell: (order) => (
        <span className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      key: "total",
      header: "Total",
      headerClassName: "text-right",
      className: "text-right",
      cell: (order) => (
        <span className="text-sm font-medium text-foreground">
          {formatCurrency(getOrderTotal(order))}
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
      cell: (order) => <div className="flex justify-end">{actions(order)}</div>,
    });
  }

  return (
    <DataTable
      columns={columns}
      data={orders}
      getRowId={(order) => order._id}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      onRetry={onRetry}
      onRowClick={onRowClick}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
    />
  );
}
