import type { OrderStatus } from "@/types/order";
import type { UserRole } from "@/types/user";

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  wholesaler: "Wholesaler",
  customer: "Customer",
};

export type BadgeTone =
  | "default"
  | "secondary"
  | "outline"
  | "destructive"
  | "success"
  | "warning"
  | "info";

export interface OrderStatusMeta {
  label: string;
  tone: BadgeTone;
  description: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  pending: {
    label: "Pending",
    tone: "warning",
    description: "Order placed and awaiting confirmation.",
  },
  confirmed: {
    label: "Confirmed",
    tone: "info",
    description: "Order confirmed and being prepared.",
  },
  processing: {
    label: "Processing",
    tone: "info",
    description: "Order is being packed for dispatch.",
  },
  shipped: {
    label: "Shipped",
    tone: "info",
    description: "Order has left the warehouse.",
  },
  delivered: {
    label: "Delivered",
    tone: "success",
    description: "Order has been delivered to the customer.",
  },
  completed: {
    label: "Completed",
    tone: "success",
    description: "Order is closed and complete.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "destructive",
    description: "Order was cancelled.",
  },
  rejected: {
    label: "Rejected",
    tone: "destructive",
    description: "Order was rejected.",
  },
};

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
];

/** Valid forward transitions a wholesaler/admin may perform from each status. */
export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["cancelled"],
  processing: ["cancelled"],
  shipped: [],
  delivered: [],
  completed: [],
  cancelled: [],
  rejected: [],
};

export const LOW_STOCK_DEFAULT = 10;
export const PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50];
