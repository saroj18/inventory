import type { PaginationParams } from "@/types/api";

export interface ProductWholesaler {
  _id: string;
  name: string;
  businessName?: string;
  email?: string;
  phone?: string;
}

export interface Product {
  _id: string;
  name: string;
  sku: string;
  description?: string;
  category: string;
  price: number;
  images?: string[];
  imageUrl?: string;
  stock?: number;
  availableStock?: number;
  lowStockThreshold?: number;
  wholesalerId?: string;
  wholesaler?: ProductWholesaler;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ProductSort =
  | "newest"
  | "oldest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | "stock-asc"
  | "stock-desc";

export interface ProductListParams extends PaginationParams {
  search?: string;
  category?: string;
  wholesalerId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  status?: "active" | "inactive" | "all";
}

export interface ProductInput {
  name: string;
  sku: string;
  description: string;
  category: string;
  price: number;
  stock: number;
}
