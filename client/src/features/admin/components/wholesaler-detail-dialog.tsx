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
import { useProducts } from "@/hooks/use-products";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import type { Order } from "@/types/order";
import type { User } from "@/types/user";
import {
  getOrderReference,
  getOrderTotal,
} from "@/features/orders/order-utils";

interface WholesalerDetailDialogProps {
  wholesaler: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WholesalerDetailDialog({
  wholesaler,
  open,
  onOpenChange,
}: WholesalerDetailDialogProps) {
  const enabled = open && Boolean(wholesaler);
  const productsQuery = useProducts(
    { wholesalerId: wholesaler?._id, page: 1, limit: 1 },
    { enabled },
  );
  const ordersQuery = useOrders(
    { wholesalerId: wholesaler?._id, page: 1, limit: 5 },
    { enabled },
  );

  const productCount = productsQuery.data?.meta.total;
  const orderCount = ordersQuery.data?.meta.total;
  const recentOrders: Order[] = ordersQuery.data?.items ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Wholesaler details</DialogTitle>
          <DialogDescription>Account, catalog and order activity.</DialogDescription>
        </DialogHeader>

        {wholesaler ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                <AvatarFallback>{getInitials(wholesaler.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">
                  {wholesaler.businessName || wholesaler.name}
                </p>
                <p className="truncate text-sm text-muted-foreground">{wholesaler.email}</p>
              </div>
              <div className="ml-auto">
                <AccountStatusBadge isActive={wholesaler.isActive} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">Products</p>
                {productsQuery.isLoading ? (
                  <Skeleton className="mt-1 h-7 w-12" />
                ) : (
                  <p className="text-xl font-semibold text-foreground">{productCount ?? 0}</p>
                )}
              </div>
              <div className="rounded-lg border bg-muted/40 p-3">
                <p className="text-xs text-muted-foreground">Orders</p>
                {ordersQuery.isLoading ? (
                  <Skeleton className="mt-1 h-7 w-12" />
                ) : (
                  <p className="text-xl font-semibold text-foreground">{orderCount ?? 0}</p>
                )}
              </div>
            </div>

            <Separator />

            <DetailGrid>
              <DetailField label="Contact name">{wholesaler.name}</DetailField>
              <DetailField label="Phone">{wholesaler.phone || "—"}</DetailField>
              <DetailField label="Joined">{formatDate(wholesaler.createdAt)}</DetailField>
              <DetailField label="Account ID">{wholesaler._id}</DetailField>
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
                <p className="text-sm text-muted-foreground">No orders recorded yet.</p>
              ) : (
                <ul className="divide-y rounded-lg border">
                  {recentOrders.map((order) => (
                    <li key={order._id} className="flex items-center justify-between gap-3 px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          #{getOrderReference(order)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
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
          {wholesaler ? (
            <Button asChild>
              <Link to={`/admin/users?role=wholesaler&search=${encodeURIComponent(wholesaler.name)}`}>
                Manage account
              </Link>
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
