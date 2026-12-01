import { Package, Store, UserRound } from "lucide-react";
import type * as React from "react";
import { DetailField, DetailGrid } from "@/components/common/detail-field";
import { EmptyState } from "@/components/common/empty-state";
import { OrderStatusBadge } from "@/components/common/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/order";
import {
  getOrderItemCount,
  getOrderItemSubtotal,
  getOrderReference,
  getOrderTotal,
} from "@/features/orders/order-utils";
import { OrderTimeline } from "@/features/orders/components/order-timeline";

interface OrderDetailViewProps {
  order: Order;
  actions?: React.ReactNode;
}

export function OrderDetailView({ order, actions }: OrderDetailViewProps) {
  const total = getOrderTotal(order);
  const itemCount = getOrderItemCount(order);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Order items</CardTitle>
            <span className="text-sm text-muted-foreground">{itemCount} items</span>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {order.items.map((item, index) => (
                <div key={`${item.productId}-${index}`} className="flex items-center gap-3 py-3">
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <Package className="size-5 text-muted-foreground" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.sku ? `${item.sku} · ` : ""}
                      {item.price === undefined
                        ? `Price unavailable × ${item.quantity}`
                        : `${formatCurrency(item.price)} × ${item.quantity}`}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    {item.subtotal === undefined && item.price === undefined
                      ? "—"
                      : formatCurrency(getOrderItemSubtotal(item))}
                  </p>
                </div>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Order total</span>
              <span className="text-lg font-semibold text-foreground">{formatCurrency(total)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <OrderTimeline order={order} />
          </CardContent>
        </Card>

        {order.notes ? (
          <Card>
            <CardHeader>
              <CardTitle>Order notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{order.notes}</p>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <div className="space-y-6">
        {actions}

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailGrid className="sm:grid-cols-1">
              <DetailField label="Order reference">{getOrderReference(order)}</DetailField>
              <DetailField label="Status">
                <OrderStatusBadge status={order.status} />
              </DetailField>
              <DetailField label="Placed on">{formatDateTime(order.createdAt)}</DetailField>
              <DetailField label="Items">{itemCount}</DetailField>
              <DetailField label="Total">{formatCurrency(total)}</DetailField>
            </DetailGrid>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
              Customer
            </CardTitle>
          </CardHeader>
          <CardContent>
            {order.customer ? (
              <DetailGrid className="sm:grid-cols-1">
                <DetailField label="Name">{order.customer.name}</DetailField>
                {order.customer.email ? (
                  <DetailField label="Email">{order.customer.email}</DetailField>
                ) : null}
                {order.customer.phone ? (
                  <DetailField label="Phone">{order.customer.phone}</DetailField>
                ) : null}
                <DetailField label="Customer ID">
                  {order.customer._id ?? order.customerId ?? "—"}
                </DetailField>
              </DetailGrid>
            ) : order.customerId ? (
              <DetailGrid className="sm:grid-cols-1">
                <DetailField label="Customer ID">{order.customerId}</DetailField>
              </DetailGrid>
            ) : (
              <p className="text-sm text-muted-foreground">Customer details unavailable.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="size-4 text-muted-foreground" aria-hidden="true" />
              Wholesaler
            </CardTitle>
          </CardHeader>
          <CardContent>
            {order.wholesaler ? (
              <DetailGrid className="sm:grid-cols-1">
                <DetailField label="Business">
                  {order.wholesaler.businessName ?? order.wholesaler.name}
                </DetailField>
                {order.wholesaler.email ? (
                  <DetailField label="Email">{order.wholesaler.email}</DetailField>
                ) : null}
                {order.wholesaler.phone ? (
                  <DetailField label="Phone">{order.wholesaler.phone}</DetailField>
                ) : null}
                <DetailField label="Wholesaler ID">
                  {order.wholesaler._id ?? order.wholesalerId ?? "—"}
                </DetailField>
              </DetailGrid>
            ) : order.wholesalerId ? (
              <DetailGrid className="sm:grid-cols-1">
                <DetailField label="Wholesaler ID">{order.wholesalerId}</DetailField>
              </DetailGrid>
            ) : (
              <p className="text-sm text-muted-foreground">Wholesaler details unavailable.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function OrderItemsEmpty() {
  return <EmptyState title="No items" description="This order has no line items." />;
}

export function OrderPlacedSummary({ order }: { order: Order }) {
  return (
    <p className="text-sm text-muted-foreground">
      Placed {formatDate(order.createdAt)} · {getOrderItemCount(order)} items
    </p>
  );
}
