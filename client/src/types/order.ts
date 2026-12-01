import type { Address, AddressInput } from "@/types/address";
import type { PaginationParams } from "@/types/api";
import type { ProductWholesaler } from "@/types/product";
import type { UserSummary } from "@/types/user";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "completed"
  | "cancelled"
  | "rejected";

export interface OrderItem {
  productId: string;
  name: string;
  sku?: string;
  price?: number;
  quantity: number;
  image?: string;
  subtotal?: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp?: string;
  createdAt?: string;
  note?: string;
}

export interface Order {
  _id: string;
  orderNumber?: string;
  customerId?: string;
  customer?: UserSummary;
  wholesalerId?: string;
  wholesaler?: ProductWholesaler;
  items: OrderItem[];
  subtotal?: number;
  total?: number;
  totalAmount?: number;
  status: OrderStatus;
  deliveryAddress?: Address;
  notes?: string;
  statusHistory?: OrderStatusEvent[];
  createdAt: string;
  updatedAt?: string;
}

export interface OrderListParams extends PaginationParams {
  search?: string;
  status?: OrderStatus | "all";
  customerId?: string;
  wholesalerId?: string;
}

export interface CreateOrderInput {
  items: { productId: string; quantity: number }[];
  deliveryAddressId?: string;
  deliveryAddress?: AddressInput;
  notes?: string;
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
  note?: string;
}
