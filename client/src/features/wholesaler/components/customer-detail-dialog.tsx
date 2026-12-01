import { Link } from "react-router-dom";
import { DetailField, DetailGrid } from "@/components/common/detail-field";
import { AccountStatusBadge, OrderStatusBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrders } from "@/hooks/use-orders";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import type { Customer } from "@/types/customer";
import {
  getOrderReference,
  getOrderTotal,
} from "@/features/orders/order-utils";

interface CustomerDetailDialogProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomerDetailDialog({
  customer,
  open,
  onOpenChange,
}: CustomerDetailDialogProps) {
  const enabled = open && Boolean(customer);
  const ordersQuery = useOrders(
    { customerId: customer?.userId._id, page: 1, limit: 5 },
    { enabled },
  );

  const recentOrders = ordersQuery.data?.items ?? [];
  const orderCount = ordersQuery.data?.meta.total;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Customer details</DialogTitle>
          <DialogDescription>Contact information and recent order history.</DialogDescription>
        </DialogHeader>

        {customer ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                <AvatarFallback>{getInitials(customer.userId.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">
                  {customer.userId.name}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {customer.userId.email}
                </p>
              </div>
              <div className="ml-auto">
                <AccountStatusBadge isActive={customer.userId.isActive} />
              </div>
            </div>

            <Separator />

            <DetailGrid>
              <DetailField label="Customer since">{formatDate(customer.createdAt)}</DetailField>
              <DetailField label="Orders">
                {ordersQuery.isLoading ? "…" : (customer.totalOrders ?? orderCount ?? 0)}
              </DetailField>
              <DetailField label="Account ID">{customer.userId._id}</DetailField>
            </DetailGrid>

            <Separator />

            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">Recent orders</p>
              {ordersQuery.isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : recentOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No orders yet.</p>
              ) : (
                <ul className="divide-y rounded-lg border">
                  {recentOrders.map((order) => (
                    <li
                      key={order._id}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <Link
                        to={`/wholesaler/orders/${order._id}`}
                        className="min-w-0 text-sm font-medium text-foreground hover:underline"
                      >
                        #{getOrderReference(order)}
                        <span className="block text-xs font-normal text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </span>
                      </Link>
                      <div className="flex items-center gap-2">
                        <OrderStatusBadge status={order.status} />
                        <span className="text-sm font-medium text-foreground">
                          {formatCurrency(getOrderTotal(order))}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
