import type { Order, OrderItem, OrderStatus } from "@/types/order";

export function getOrderTotal(order: Order): number {
  if (typeof order.total === "number") return order.total;
  if (typeof order.totalAmount === "number") return order.totalAmount;
  if (typeof order.subtotal === "number") return order.subtotal;
  return order.items.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);
}

export function getOrderItemSubtotal(item: OrderItem): number {
  return typeof item.subtotal === "number"
    ? item.subtotal
    : (item.price ?? 0) * item.quantity;
}

export function getOrderItemCount(order: Order): number {
  return Array.isArray(order.items) ? order.items.length : 0;
}

export function getOrderReference(order: Order): string {
  return order.orderNumber ?? order._id.slice(-8).toUpperCase();
}

export function getOrderCustomerName(order: Order): string {
  return order.customer?.name ?? "Customer";
}

export function sortStatusHistory(
  order: Order,
): { status: OrderStatus; timestamp?: string; createdAt?: string; note?: string }[] {
  const history = order.statusHistory ?? [];
  return [...history].sort((a, b) => {
    const aTime = new Date(a.timestamp ?? a.createdAt ?? 0).getTime();
    const bTime = new Date(b.timestamp ?? b.createdAt ?? 0).getTime();
    return aTime - bTime;
  });
}
