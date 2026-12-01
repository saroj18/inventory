import { isRecord, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { toNumber } from "@/lib/utils";
import { fromApiOrderStatus } from "@/services/order.service";
import type { Order } from "@/types/order";
import type { Product } from "@/types/product";
import type {
  AdminDashboardStats,
  AdminReport,
  ProductPerformance,
  SeriesPoint,
  StatusCount,
  WholesalerDashboardStats,
  WholesalerReport,
} from "@/types/report";

type Data = Record<string, unknown>;

function asStatusCounts(value: unknown): StatusCount[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((entry) => ({
      status: String(entry.status ?? entry._id ?? ""),
      count: toNumber(entry.count ?? entry.total),
    }))
    .filter((entry) => entry.status.length > 0);
}

function asSeries(value: unknown): SeriesPoint[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isRecord)
    .map((entry) => ({
      date: String(entry.date ?? entry._id ?? entry.label ?? ""),
      value: toNumber(
        entry.value ?? entry.sales ?? entry.total ?? entry.revenue,
      ),
      secondary:
        entry.secondary !== undefined ? toNumber(entry.secondary) : undefined,
    }))
    .filter((entry) => entry.date.length > 0);
}

function asOrders(value: unknown): Order[] {
  if (!Array.isArray(value)) return [];
  return value.map((order) => {
    if (!isRecord(order)) {
      throw new Error("Invalid order received in dashboard response.");
    }
    return {
      ...order,
      status: fromApiOrderStatus(String(order.status)),
    } as Order;
  });
}

function asProducts(value: unknown): Product[] {
  return Array.isArray(value) ? (value as Product[]) : [];
}

function asProductPerformance(value: unknown): ProductPerformance[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((entry) => ({
    productId: String(entry.productId ?? entry._id ?? ""),
    name: String(entry.name ?? entry.productName ?? "Product"),
    unitsSold: toNumber(entry.unitsSold ?? entry.quantity ?? entry.sold),
    revenue: toNumber(entry.revenue ?? entry.sales),
  }));
}

function mergeStats(root: unknown): Data {
  const record = isRecord(root) ? root : {};
  const inventory = isRecord(record.inventory) ? record.inventory : {};
  const charts = isRecord(record.charts) ? record.charts : {};
  const stats = isRecord(record.stats) ? record.stats : {};
  return { ...record, ...inventory, ...charts, ...stats };
}

function coerceAdminDashboard(payload: unknown): AdminDashboardStats {
  const data = mergeStats(unwrapEnvelope<unknown>(payload));
  return {
    totalUsers: toNumber(data.totalUsers ?? data.users),
    totalWholesalers: toNumber(data.totalWholesalers ?? data.wholesalers),
    totalCustomers: toNumber(data.totalCustomers ?? data.customers),
    totalProducts: toNumber(data.totalProducts ?? data.products),
    totalOrders: toNumber(data.totalOrders ?? data.orders),
    totalRevenue:
      data.totalRevenue !== undefined ? toNumber(data.totalRevenue) : undefined,
    ordersByStatus: asStatusCounts(data.ordersByStatus),
    salesOverview: asSeries(data.salesOverview),
    recentOrders: asOrders(data.recentOrders),
    lowStockProducts: asProducts(data.lowStockProducts),
  };
}

function coerceWholesalerDashboard(payload: unknown): WholesalerDashboardStats {
  const data = mergeStats(unwrapEnvelope<unknown>(payload));
  const lowStock = Array.isArray(data.lowStockProducts)
    ? asProducts(data.lowStockProducts)
    : asProducts(data.lowStock);
  return {
    totalProducts: toNumber(data.totalProducts ?? data.products),
    totalStock: toNumber(data.totalStock ?? data.stock),
    lowStockProducts: toNumber(
      Array.isArray(data.lowStockProducts)
        ? data.lowStockCount
        : (data.lowStockProducts ?? data.lowStockCount),
      lowStock.length,
    ),
    totalOrders: toNumber(data.totalOrders ?? data.orders),
    pendingOrders: toNumber(data.pendingOrders ?? data.pending),
    completedOrders: toNumber(data.completedOrders ?? data.completed),
    totalSales:
      data.totalSales !== undefined ? toNumber(data.totalSales) : undefined,
    salesOverview: asSeries(data.salesOverview),
    recentOrders: asOrders(data.recentOrders),
    lowStock,
  };
}

function coerceWholesalerReport(payload: unknown): WholesalerReport {
  const data = mergeStats(unwrapEnvelope<unknown>(payload));
  return {
    totalSales: toNumber(data.totalSales ?? data.sales),
    totalOrders: toNumber(data.totalOrders ?? data.orders),
    averageOrderValue:
      data.averageOrderValue !== undefined
        ? toNumber(data.averageOrderValue)
        : undefined,
    ordersByStatus: asStatusCounts(data.ordersByStatus),
    salesOverview: asSeries(data.salesOverview),
    productPerformance: asProductPerformance(
      data.productPerformance ?? data.topProducts,
    ),
    inventory: {
      totalProducts: toNumber(data.totalProducts),
      totalStock: toNumber(data.totalStock),
      lowStock: toNumber(data.lowStockProducts ?? data.lowStockCount),
    },
  };
}

function coerceAdminReport(payload: unknown): AdminReport {
  const data = mergeStats(unwrapEnvelope<unknown>(payload));
  const userStats = isRecord(data.userStatistics) ? data.userStatistics : data;
  const orderStats = isRecord(data.orderStatistics)
    ? data.orderStatistics
    : data;
  return {
    userStatistics: {
      total: toNumber(userStats.total ?? userStats.totalUsers),
      admins: toNumber(userStats.admins ?? userStats.totalAdmins),
      wholesalers: toNumber(
        userStats.wholesalers ?? userStats.totalWholesalers,
      ),
      customers: toNumber(userStats.customers ?? userStats.totalCustomers),
      active: toNumber(userStats.active ?? userStats.activeUsers),
      inactive: toNumber(userStats.inactive ?? userStats.inactiveUsers),
    },
    orderStatistics: {
      total: toNumber(orderStats.total ?? orderStats.totalOrders),
      byStatus: asStatusCounts(
        orderStats.byStatus ?? orderStats.ordersByStatus,
      ),
    },
    salesOverview: asSeries(data.salesOverview),
    recentActivity: Array.isArray(data.recentActivity)
      ? (data.recentActivity as AdminReport["recentActivity"])
      : undefined,
  };
}

export const reportService = {
  async adminDashboard(): Promise<AdminDashboardStats> {
    const response = await api.get("/reports/admin/dashboard");
    return coerceAdminDashboard(response.data);
  },

  async adminReport(): Promise<AdminReport> {
    const response = await api.get("/reports/admin");
    return coerceAdminReport(response.data);
  },

  async wholesalerDashboard(): Promise<WholesalerDashboardStats> {
    const response = await api.get("/reports/wholesaler/dashboard");
    return coerceWholesalerDashboard(response.data);
  },

  async wholesalerReport(): Promise<WholesalerReport> {
    const response = await api.get("/reports/wholesaler");
    return coerceWholesalerReport(response.data);
  },
};
