import { OrderStatus } from '../../constants/orderStatus.js';
import { UserRole } from '../../constants/roles.js';
import { OrderModel } from '../orders/order.model.js';
import { ProductModel } from '../products/product.model.js';
import { UserModel } from '../users/user.model.js';

export async function getSystemOverview() {
  const [usersByRole, productCount, orderCount, lowStockCount] =
    await Promise.all([
      UserModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$role', count: { $sum: 1 } } },
      ]),
      ProductModel.countDocuments({ status: 'Active' }),
      OrderModel.countDocuments(),
      OrderModel.aggregate<{ _id: null; total: number }>([
        { $match: { status: { $ne: OrderStatus.CANCELLED } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
    ]);

  const roleCounts: Record<string, number> = {
    [UserRole.ADMIN]: 0,
    [UserRole.WHOLESALER]: 0,
    [UserRole.CUSTOMER]: 0,
  };

  for (const entry of usersByRole) {
    roleCounts[entry._id] = entry.count;
  }

  return {
    users: roleCounts,
    activeProducts: productCount,
    orders: orderCount,
    lowStockProducts: lowStockCount,
  };
}
