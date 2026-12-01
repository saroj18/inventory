import type { User } from "@/types/user";

export interface Customer {
  _id: string;
  userId: Pick<User, "_id" | "name" | "email" | "phone" | "isActive">;
  totalOrders?: number;
  loyaltyPoints?: number;
  preferredCategories?: string[];
  createdAt?: string;
  updatedAt?: string;
}
