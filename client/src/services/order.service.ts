import { normalizeList, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { cleanParams } from "@/lib/query-params";
import type { PaginatedResult } from "@/types/api";
import type {
  Order,
  OrderItem,
  CreateOrderInput,
  OrderListParams,
  UpdateOrderStatusInput,
} from "@/types/order";
import type { ProductWholesaler } from "@/types/product";
import type { UserSummary } from "@/types/user";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

type ApiProductSummary = {
  _id?: string;
  name?: string;
  sku?: string;
  price?: number;
  image?: string;
  imageUrl?: string;
};

type ApiOrderItem = Omit<OrderItem, "name" | "productId" | "price" | "subtotal" | "image"> & {
  productId: string | ApiProductSummary;
  name?: string;
  product?: ApiProductSummary;
  price?: number;
  unitPrice?: number;
  subtotal?: number;
  lineTotal?: number;
  image?: string;
  imageUrl?: string;
};

type ApiOrder = Omit<Order, "customerId" | "wholesalerId" | "items"> & {
  customerId?: string | UserSummary;
  wholesalerId?: string | ProductWholesaler;
  items: ApiOrderItem[];
};

type ApiOrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Rejected";

function toApiOrderStatus(status: Order["status"]): ApiOrderStatus {
  switch (status) {
    case "pending":
      return "Pending";
    case "confirmed":
      return "Confirmed";
    case "processing":
      return "Processing";
    case "shipped":
      return "Shipped";
    case "delivered":
      return "Delivered";
    case "cancelled":
      return "Cancelled";
    case "rejected":
      return "Rejected";
    case "completed":
      throw new Error("Completed is not a supported API order status.");
  }
}

export function fromApiOrderStatus(status: string): Order["status"] {
  switch (status.toLowerCase()) {
    case "pending":
      return "pending";
    case "confirmed":
      return "confirmed";
    case "processing":
      return "processing";
    case "shipped":
      return "shipped";
    case "delivered":
      return "delivered";
    case "cancelled":
      return "cancelled";
    case "rejected":
      return "rejected";
    case "completed":
      return "completed";
    default:
      throw new Error(`Unsupported order status from API: ${status}`);
  }
}

function normalizeOrder(order: ApiOrder): Order {
  const populatedCustomer =
    typeof order.customerId === "object" && order.customerId !== null
      ? order.customerId
      : undefined;
  const populatedWholesaler =
    typeof order.wholesalerId === "object" && order.wholesalerId !== null
      ? order.wholesalerId
      : undefined;

  return {
    ...order,
    customer: order.customer ?? populatedCustomer,
    customerId:
      typeof order.customerId === "string"
        ? order.customerId
        : populatedCustomer?._id,
    wholesaler: order.wholesaler ?? populatedWholesaler,
    wholesalerId:
      typeof order.wholesalerId === "string"
        ? order.wholesalerId
        : populatedWholesaler?._id,
    items: order.items.map((item, index) => {
      const productReference =
        typeof item.productId === "object" && item.productId !== null
          ? item.productId
          : undefined;
      const product =
        item.product ??
        productReference;
      const productId =
        typeof item.productId === "string"
          ? item.productId
          : productReference?._id ?? product?._id;
      const subtotal = item.subtotal ?? item.lineTotal;
      const price =
        item.price ??
        item.unitPrice ??
        product?.price ??
        (subtotal !== undefined && item.quantity > 0
          ? subtotal / item.quantity
          : undefined);

      return {
        productId: productId ?? `unknown-product-${index}`,
        name: item.name ?? product?.name ?? "Product",
        sku: item.sku ?? product?.sku,
        price,
        quantity: item.quantity,
        subtotal,
        image: item.image ?? item.imageUrl ?? product?.image ?? product?.imageUrl,
      };
    }),
    status: fromApiOrderStatus(String(order.status)),
    statusHistory: order.statusHistory?.map((event) => ({
      ...event,
      status: fromApiOrderStatus(String(event.status)),
    })),
  };
}

export const orderService = {
  async list(params: OrderListParams = {}): Promise<PaginatedResult<Order>> {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const response = await api.get("/orders", {
      params: cleanParams({
        search: params.search,
        status:
          params.status && params.status !== "all"
            ? toApiOrderStatus(params.status)
            : undefined,
        customerId: params.customerId,
        wholesalerId: params.wholesalerId,
        page,
        limit,
      }),
    });
    const result = normalizeList<ApiOrder>(response.data, { page, limit });
    return { ...result, items: result.items.map(normalizeOrder) };
  },

  async getById(id: string): Promise<Order> {
    const response = await api.get(`/orders/${id}`);
    return normalizeOrder(unwrapEnvelope<ApiOrder>(response.data));
  },

  async create(input: CreateOrderInput): Promise<Order> {
    const response = await api.post("/orders", { ...input, status: "Pending" });
    return normalizeOrder(unwrapEnvelope<ApiOrder>(response.data));
  },

  async updateStatus(id: string, input: UpdateOrderStatusInput): Promise<Order> {
    const response = await api.patch(`/orders/${id}/status`, {
      ...input,
      status: toApiOrderStatus(input.status),
    });
    return normalizeOrder(unwrapEnvelope<ApiOrder>(response.data));
  },

  async cancel(id: string, reason?: string): Promise<Order> {
    const response = await api.post(`/orders/${id}/cancel`, { reason });
    return normalizeOrder(unwrapEnvelope<Order>(response.data));
  },
};
