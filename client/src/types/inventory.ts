import type { PaginationParams } from "@/types/api";
import type { Product } from "@/types/product";

export type InventoryTransactionType =
  | "add"
  | "reduce"
  | "adjust"
  | "order"
  | "restock"
  | "correction";

export interface InventoryItem {
  _id?: string;
  productId: string;
  product?: Product;
  stock: number;
  reserved?: number;
  available?: number;
  lowStockThreshold?: number;
  updatedAt?: string;
}

export interface InventoryTransaction {
  _id: string;
  type: InventoryTransactionType;
  quantity: number;
  previousStock?: number;
  newStock?: number;
  note?: string;
  product?: Product;
  productId?: string;
  createdAt: string;
}

export interface InventoryListParams extends PaginationParams {
  search?: string;
  lowStock?: boolean;
}

export interface InventoryTransactionParams extends PaginationParams {
  productId?: string;
  type?: InventoryTransactionType | "all";
}

export interface StockAdjustmentInput {
  quantity: number;
  note?: string;
}
