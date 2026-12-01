import type { Order } from "@/types/order";
import type { Product } from "@/types/product";

export interface StatusCount {
  status: string;
  count: number;
}

export interface SeriesPoint {
  date: string;
  value: number;
  secondary?: number;
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalWholesalers: number;
  totalCustomers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue?: number;
  ordersByStatus?: StatusCount[];
  salesOverview?: SeriesPoint[];
  recentOrders?: Order[];
  lowStockProducts?: Product[];
}

export interface WholesalerDashboardStats {
  totalProducts: number;
  totalStock: number;
  lowStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales?: number;
  salesOverview?: SeriesPoint[];
  recentOrders?: Order[];
  lowStock?: Product[];
}

export interface ProductPerformance {
  productId: string;
  name: string;
  unitsSold: number;
  revenue: number;
}

export interface WholesalerReport {
  totalSales: number;
  totalOrders: number;
  averageOrderValue?: number;
  ordersByStatus?: StatusCount[];
  salesOverview?: SeriesPoint[];
  productPerformance?: ProductPerformance[];
  inventory?: {
    totalProducts: number;
    totalStock: number;
    lowStock: number;
  };
}

export interface AdminReport {
  userStatistics?: {
    total: number;
    admins: number;
    wholesalers: number;
    customers: number;
    active: number;
    inactive: number;
  };
  orderStatistics?: {
    total: number;
    byStatus: StatusCount[];
  };
  salesOverview?: SeriesPoint[];
  recentActivity?: { _id: string; description: string; createdAt: string }[];
}
