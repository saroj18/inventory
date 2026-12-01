import type { Address } from "@/types/address";
import type { PaginationParams } from "@/types/api";

export type UserRole = "admin" | "wholesaler" | "customer";

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string;
  businessName?: string;
  address?: Address;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserSummary {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  role?: UserRole;
  businessName?: string;
}

export type UserAccountStatus = "active" | "inactive";

export interface UserListParams extends PaginationParams {
  search?: string;
  role?: UserRole | "all";
  status?: UserAccountStatus | "all";
}

export interface UpdateProfileInput {
  name: string;
  phone?: string;
  businessName?: string;
}
