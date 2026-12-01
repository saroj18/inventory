import { Types } from 'mongoose';
import { OrderStatus } from '../../constants/orderStatus.js';
import { UserRole } from '../../constants/roles.js';
import { OrderModel } from '../orders/order.model.js';
import { ProductModel } from '../products/product.model.js';
import { UserModel } from '../users/user.model.js';

export interface ReportQuery {
  fromDate?: Date;
  toDate?: Date;
  wholesalerId?: string;
}

function matchFor(
  query: ReportQuery,
  actor: { role: UserRole; userId: string },
) {
  const match: Record<string, unknown> = {};

  if (actor.role === UserRole.WHOLESALER) {
    match.wholesalerId = actor.userId;
  }

  if (query.wholesalerId && actor.role === UserRole.ADMIN) {
    match.wholesalerId = query.wholesalerId;
  }

  if (query.fromDate || query.toDate) {
    match.createdAt = {
      ...(query.fromDate ? { $gte: query.fromDate } : {}),
      ...(query.toDate ? { $lte: query.toDate } : {}),
    };
  }

  return match;
}

export async function salesReport(
  query: ReportQuery,
  actor: { role: UserRole; userId: string },
) {
  const match = matchFor(query, actor);

  const [daily, statusBreakdown, totals] = await Promise.all([
    OrderModel.aggregate<{ _id: string; revenue: number; orders: number }>([
      { $match: { ...match, status: { $ne: OrderStatus.CANCELLED } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    OrderModel.aggregate<{ _id: string; count: number }>([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    OrderModel.aggregate<{
      _id: null;
      revenue: number;
      orders: number;
      averageOrderValue: number;
    }>([
      { $match: { ...match, status: { $ne: OrderStatus.CANCELLED } } },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
          averageOrderValue: { $avg: '$total' },
        },
      },
    ]),
  ]);

  return {
    daily,
    statusBreakdown,
    totals: totals[0] ?? { revenue: 0, orders: 0, averageOrderValue: 0 },
  };
}

export async function topProducts(
  query: ReportQuery,
  actor: { role: UserRole; userId: string },
) {
  const match = matchFor(query, actor);

  const rows = await OrderModel.aggregate<{
    _id: unknown;
    name: string;
    unitsSold: number;
    revenue: number;
  }>([
    { $match: { ...match, status: { $ne: OrderStatus.CANCELLED } } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.productId',
        name: { $first: '$items.name' },
        unitsSold: { $sum: '$items.quantity' },
        revenue: { $sum: '$items.lineTotal' },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 10 },
  ]);

  return rows;
}

export async function adminDashboard(actor: {
  role: UserRole;
  userId: string;
}) {
  const match = actor.role === UserRole.ADMIN ? {} : { role: actor.role };

  const [
    users,
    orders,
    products,
    recentOrders,
    salesOverview,
    orderByStatus,
    lowStockProducts,
  ] = await Promise.all([
    UserModel.countDocuments({
      ...match,
      role: UserRole.ADMIN,
    }),
    OrderModel.countDocuments({ role: UserRole.ADMIN }),
    ProductModel.countDocuments({ role: UserRole.ADMIN }),
    OrderModel.aggregate([{ $sort: { createdAt: -1 } }, { $limit: 5 }]),
    OrderModel.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    OrderModel.aggregate<{ _id: string; count: number }>([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    ProductModel.find({ stock: { $lt: 10 } })
      .sort({ stock: 1, name: 1 })
      .limit(5)
      .lean()
      .exec(),
  ]);

  return {
    totalUsers: users,
    totalWholesalers: await UserModel.countDocuments({
      role: UserRole.WHOLESALER,
    }),
    totalCustomers: await UserModel.countDocuments({
      role: UserRole.CUSTOMER,
    }),
    totalProducts: products,
    totalOrders: orders,
    totalRevenue: 0,
    ordersByStatus: orderByStatus,
    salesOverview: salesOverview,
    recentOrders: recentOrders,
    lowStockProducts,
  };
}

export async function adminReport(actor: { role: UserRole; userId: string }) {
  const match = actor.role === UserRole.ADMIN ? {} : { role: actor.role };

  const [userStats, orderStats, sales, recentOrders, salesOverview] =
    await Promise.all([
      OrderModel.aggregate<{ _id: string; count: number }>([
        { $match: match },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      OrderModel.aggregate<{ total: number; revenue: number; orders: number }>([
        {
          $match: {
            ...match,
            status: { $nin: [OrderStatus.CANCELLED, OrderStatus.REJECTED] },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total' },
            totalOrders: { $sum: 1 },
          },
        },
      ]),
      OrderModel.aggregate([{ $sort: { createdAt: -1 } }, { $limit: 5 }]),
      OrderModel.aggregate([{ $sort: { createdAt: -1 } }, { $limit: 5 }]),
      OrderModel.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

  const statusCounts: Record<string, number> = {};
  for (const entry of userStats) {
    statusCounts[entry._id] = entry.count;
  }

  return {
    userStatistics: {
      total: userStats.length,
      admins: 0,
      wholesalers: 0,
      customers: 0,
      active: 0,
      inactive: 0,
    },
    orderStatistics: {
      total: orderStats[0]?.orders ?? 0,
      byStatus: statusCounts,
    },
    salesOverview: salesOverview,
    recentActivity: sales.map((o) => ({
      date: o.createdAt?.toISOString?.() ?? '',
      status: o.status,
    })),
    recentOrders: recentOrders,
  };
}

export async function wholesalerDashboard(actor: {
  role: UserRole;
  userId: string;
}) {
  const match =
    actor.role === UserRole.WHOLESALER ? { wholesalerId: actor.userId } : {};
  const productFilter =
    actor.role === UserRole.WHOLESALER
      ? { createdBy: new Types.ObjectId(actor.userId) }
      : {};

  const [
    users,
    orders,
    products,
    totalStock,
    lowStock,
    pendingOrders,
    completedOrders,
    recentOrders,
    salesOverview,
    lowStockProducts,
  ] = await Promise.all([
    UserModel.countDocuments({
      ...match,
      role: UserRole.WHOLESALER,
    }),
    OrderModel.countDocuments({ role: UserRole.WHOLESALER }),
    ProductModel.countDocuments({
      ...productFilter,
      status: 'Active',
    }),
    ProductModel.aggregate([
      { $match: productFilter },
      { $group: { _id: null, totalStock: { $sum: '$stock' } } },
    ]),
    ProductModel.aggregate([
      { $match: { ...productFilter, stock: { $lt: 10 } } },
      { $group: { _id: null, lowStockCount: { $sum: 1 } } },
    ]),
    OrderModel.countDocuments({ ...match, status: OrderStatus.PENDING }),
    OrderModel.countDocuments({ ...match, status: OrderStatus.CONFIRMED }),
    OrderModel.aggregate([{ $sort: { createdAt: -1 } }, { $limit: 5 }]),
    OrderModel.aggregate([
      // { $match: { ...match, status: { $ne: OrderStatus.CANCELLED } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    ProductModel.aggregate([
      { $match: { ...productFilter, stock: { $lt: 10 } } },
      { $sort: { stock: 1 } },
      { $limit: 5 },
    ]),
  ]);

  return {
    totalUsers: users,
    totalStock: totalStock[0]?.totalStock ?? 0,
    lowStockCount: lowStock[0]?.lowStockCount ?? 0,
    pendingOrders,
    completedOrders,
    recentOrders: recentOrders,
    totalWholesalers: await UserModel.countDocuments({
      role: UserRole.WHOLESALER,
    }),
    totalCustomers: await UserModel.countDocuments({
      role: UserRole.CUSTOMER,
    }),
    totalProducts: products,
    totalOrders: orders,
    totalRevenue: 0,
    ordersByStatus: [],
    salesOverview: salesOverview,
    lowStockProducts: lowStockProducts,
  };
}

export async function productCatalogSummary(actor: {
  role: UserRole;
  userId: string;
}) {
  const match =
    actor.role === UserRole.WHOLESALER ? { createdBy: actor.userId } : {};

  return ProductModel.aggregate<{ _id: string; count: number }>([
    { $match: match },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
}
