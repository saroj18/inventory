import { Types } from 'mongoose';
import { OrderStatus } from '../../constants/orderStatus.js';
import { UserRole } from '../../constants/roles.js';
import { OrderModel } from '../orders/order.model.js';
import { ProductModel } from '../products/product.model.js';
import { UserModel } from '../users/user.model.js';
import * as reportService from '../reports/reports.service.js';

type Actor = { role: UserRole; userId: string };

export async function getDashboard(actor: Actor) {
  if (actor.role === UserRole.ADMIN) {
    return getAdminDashboard();
  }

  if (actor.role === UserRole.WHOLESALER) {
    return getWholesalerDashboard(actor.userId);
  }

  return getCustomerDashboard(actor.userId);
}

async function getAdminDashboard() {
  const [users, orders, products, lowStock] = await Promise.all([
    UserModel.countDocuments(),
    OrderModel.countDocuments(),
    ProductModel.countDocuments({ status: 'Active' }),

    reportService.salesReport({}, { role: UserRole.ADMIN, userId: '' }),
  ]);

  return {
    role: UserRole.ADMIN,
    summary: {
      users,
      orders,
      activeProducts: products,
      lowStockItems: lowStock,
    },
    recentOrders: await OrderModel.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  };
}

async function getWholesalerDashboard(userId: string) {
  const actor = { role: UserRole.WHOLESALER, userId };

  const [products, lowStock, sales] = await Promise.all([
    ProductModel.countDocuments({ createdBy: userId, status: 'Active' }),

    reportService.salesReport({}, actor),
    reportService.productCatalogSummary(actor),
  ]);

  return {
    role: UserRole.WHOLESALER,
    summary: { activeProducts: products, lowStockItems: lowStock },
    recentOrders: await OrderModel.find({ wholesalerId: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  };
}

async function getCustomerDashboard(userId: string) {
  const [orders, pending, delivered, spent] = await Promise.all([
    OrderModel.countDocuments({ customerId: userId }),
    OrderModel.countDocuments({
      customerId: userId,
      status: OrderStatus.PENDING,
    }),
    OrderModel.countDocuments({
      customerId: userId,
      status: OrderStatus.DELIVERED,
    }),
    OrderModel.aggregate<{ _id: null; total: number }>([
      {
        $match: {
          customerId: new Types.ObjectId(userId),
          status: { $ne: OrderStatus.CANCELLED },
        },
      },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ]);

  return {
    role: UserRole.CUSTOMER,
    summary: {
      orders,
      pendingOrders: pending,
      deliveredOrders: delivered,
      totalSpent: spent[0]?.total ?? 0,
    },
    recentOrders: await OrderModel.find({ customerId: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  };
}
