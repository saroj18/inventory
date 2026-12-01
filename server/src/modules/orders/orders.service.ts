import { Types } from 'mongoose';
import { runInTransaction } from '../../config/database.js';
import {
  CUSTOMER_CANCELLABLE,
  ORDER_TRANSITIONS,
  OrderStatus,
  RESTOCK_STATUSES,
} from '../../constants/orderStatus.js';
import { HTTP } from '../../constants/httpStatus.js';
import { UserRole } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type { TokenPayload } from '../../utils/token.js';

import type { CheckoutInput } from './cart.validation.js';
import { CustomerProfileModel } from '../customers/customer.model.js';
import { ProductModel } from '../products/product.model.js';
import { OrderModel, type Order, type OrderItem } from './order.model.js';
import type { OrderQueryInput } from './order.validation.js';

interface PendingItem {
  productId: Types.ObjectId;
  wholesalerId: Types.ObjectId;
  quantity: number;
  name: string;
  sku: string;
  imageUrl: string;
  unitPrice: number;
}

interface OrderGroup {
  wholesalerId: Types.ObjectId;
  items: PendingItem[];
  subtotal: number;
}

function toObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError('Invalid identifier', HTTP.BAD_REQUEST);
  }

  return new Types.ObjectId(id);
}

function assertCanView(actor: TokenPayload, order: Order): void {
  const customerIdValue: unknown = order.customerId;

  const wholesalerIdValue: unknown = order.wholesalerId;

  const customerId =
    customerIdValue &&
    typeof customerIdValue === 'object' &&
    '_id' in customerIdValue
      ? String((customerIdValue as { _id: unknown })._id)
      : String(customerIdValue);

  const wholesalerId =
    wholesalerIdValue &&
    typeof wholesalerIdValue === 'object' &&
    '_id' in wholesalerIdValue
      ? String((wholesalerIdValue as { _id: unknown })._id)
      : String(wholesalerIdValue);

  if (actor.role === UserRole.ADMIN) {
    return;
  }

  if (actor.role === UserRole.CUSTOMER && customerId === actor.userId) {
    return;
  }

  if (actor.role === UserRole.WHOLESALER && wholesalerId === actor.userId) {
    return;
  }

  throw new ApiError('You do not have access to this order', HTTP.FORBIDDEN);
}

function assertTransition(
  actor: TokenPayload,
  current: OrderStatus,
  target: OrderStatus,
): void {
  if (!ORDER_TRANSITIONS[current].includes(target)) {
    throw new ApiError(
      `Cannot change order from ${current} to ${target}`,
      HTTP.BAD_REQUEST,
    );
  }

  if (actor.role === UserRole.ADMIN) {
    return;
  }

  if (actor.role === UserRole.WHOLESALER) {
    const allowed: Array<[OrderStatus, OrderStatus]> = [
      [OrderStatus.PENDING, OrderStatus.CONFIRMED],
      [OrderStatus.PENDING, OrderStatus.REJECTED],
      [OrderStatus.PENDING, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED, OrderStatus.PROCESSING],
      [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING, OrderStatus.SHIPPED],
    ];

    if (!allowed.some(([from, to]) => from === current && to === target)) {
      throw new ApiError(
        'This role cannot perform that status transition',
        HTTP.FORBIDDEN,
      );
    }

    return;
  }

  if (actor.role === UserRole.CUSTOMER) {
    if (
      target !== OrderStatus.CANCELLED ||
      !CUSTOMER_CANCELLABLE.includes(current)
    ) {
      throw new ApiError(
        'Customers can only cancel pending, confirmed, or processing orders',
        HTTP.FORBIDDEN,
      );
    }
  }
}

function money(value: number): number {
  return Math.round(value * 100) / 100;
}

export async function createOrdersFromCart(
  customerId: string,
  input: CheckoutInput,
) {
  const customerObjectId = toObjectId(customerId);

  const quantities = new Map<string, number>();

  for (const item of input.items) {
    quantities.set(
      item.productId,
      (quantities.get(item.productId) ?? 0) + item.quantity,
    );
  }

  return runInTransaction(async (session) => {
    const productIds = [...quantities.keys()].map(toObjectId);

    const products = await ProductModel.find({
      _id: { $in: productIds },
      status: 'Active',
    })
      .session(session)
      .exec();

    if (products.length !== productIds.length) {
      throw new ApiError(
        'One or more products are no longer available',
        HTTP.NOT_FOUND,
      );
    }

    const items: OrderItem[] = [];

    for (const product of products) {
      const quantity = quantities.get(product._id.toString());

      if (quantity === undefined) {
        throw new ApiError('Invalid order item quantity', HTTP.BAD_REQUEST);
      }

      if (quantity > product.stock) {
        throw new ApiError(
          `Insufficient stock for ${product.name}: requested ${quantity}, available ${product.stock}`,
          HTTP.BAD_REQUEST,
        );
      }

      const stockUpdate = await ProductModel.updateOne(
        {
          _id: product._id,
          status: 'Active',
          stock: { $gte: quantity },
        },
        { $inc: { stock: -quantity } },
        { session },
      ).exec();

      if (stockUpdate.matchedCount !== 1) {
        throw new ApiError(
          `Insufficient stock for ${product.name}: requested ${quantity}, available ${product.stock}`,
          HTTP.BAD_REQUEST,
        );
      }

      items.push({
        productId: product._id,
        wholesalerId: product.createdBy,
        name: product.name,
        sku: product.sku ?? '',
        imageUrl: product.thumbnail ?? '',
        unitPrice: product.price,
        quantity,
        lineTotal: money(product.price * quantity),
      });
    }

    const subtotal = money(
      items.reduce((sum, item) => sum + item.lineTotal, 0),
    );

    const [order] = await OrderModel.create(
      [
        {
          customerId: customerObjectId,
          wholesalerId: products[0].createdBy,
          items,
          subtotal,
          total: subtotal,
          status: OrderStatus.PENDING,
          paymentStatus: 'Pending',
          notes: input.notes || '',
        },
      ],
      { session },
    );

    await CustomerProfileModel.updateOne(
      { userId: customerObjectId },
      {
        $inc: { totalOrders: 1 },
        $setOnInsert: { userId: customerObjectId },
      },
      { upsert: true, session },
    ).exec();

    return order;
  });
}

export async function listOrders(query: OrderQueryInput, actor: TokenPayload) {
  const { page, limit, skip } = getPagination(query.page, query.limit);

  const filter: Record<string, unknown> = {};

  if (actor.role === UserRole.CUSTOMER) {
    filter.customerId = toObjectId(actor.userId);
  }

  if (actor.role === UserRole.WHOLESALER) {
    filter.wholesalerId = toObjectId(actor.userId);
  }

  if (query.customerId && actor.role === UserRole.ADMIN) {
    filter.customerId = toObjectId(query.customerId);
  }

  if (query.wholesalerId && actor.role === UserRole.ADMIN) {
    filter.wholesalerId = toObjectId(query.wholesalerId);
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.fromDate || query.toDate) {
    filter.createdAt = {
      ...(query.fromDate ? { $gte: query.fromDate } : {}),
      ...(query.toDate ? { $lte: query.toDate } : {}),
    };
  }

  const sort: Record<string, 1 | -1> =
    query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  const [orders, total] = await Promise.all([
    OrderModel.find(filter)
      .populate('customerId', 'name email phone')
      .populate('wholesalerId', 'name email businessName')
      .populate('items.productId')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(),
    OrderModel.countDocuments(filter).exec(),
  ]);

  return { orders, meta: getPaginationMeta(total, page, limit) };
}

export async function getOrderById(id: string, actor: TokenPayload) {
  const order = await OrderModel.findById(toObjectId(id))
    .populate('customerId', 'name email phone')
    .populate('wholesalerId', 'name email businessName')
    .populate('items.productId')
    .exec();

  if (!order) {
    throw new ApiError('Order not found', HTTP.NOT_FOUND);
  }

  assertCanView(actor, order);

  return order;
}

export async function updateOrderStatus(
  id: string,
  targetStatus: OrderStatus,
  note: string,
  actor: TokenPayload,
) {
  const order = await OrderModel.findById(toObjectId(id)).exec();

  if (!order) {
    throw new ApiError('Order not found', HTTP.NOT_FOUND);
  }

  assertCanView(actor, order);

  assertTransition(actor, order.status as OrderStatus, targetStatus);

  const restoredCount = await runInTransaction(async (session) => {
    const current = await OrderModel.findByIdAndUpdate(
      { _id: order._id, status: order.status },
      {
        $set: {
          status: targetStatus,
          ...(RESTOCK_STATUSES.includes(targetStatus)
            ? { cancelledAt: new Date() }
            : {}),
          ...(targetStatus === OrderStatus.DELIVERED
            ? { deliveredAt: new Date() }
            : {}),
          ...(RESTOCK_STATUSES.includes(targetStatus) && note
            ? { cancelReason: note }
            : {}),
        },
        $push: {
          statusHistory: {
            status: targetStatus,
            changedAt: new Date(),
            changedBy: toObjectId(actor.userId),
            note,
          },
        },
      },
      { new: true, session },
    ).exec();

    if (!current) {
      throw new ApiError(
        'Order status changed before the update could be applied',
        HTTP.CONFLICT,
      );
    }

    let restored = 0;

    if (RESTOCK_STATUSES.includes(targetStatus)) {
      for (const item of current.items) {
        const stockUpdate = await ProductModel.updateOne(
          { _id: item.productId },
          { $inc: { stock: item.quantity } },
          { session },
        ).exec();

        if (stockUpdate.matchedCount !== 1) {
          throw new ApiError(
            `Product ${item.productId.toString()} could not be restocked`,
            HTTP.NOT_FOUND,
          );
        }

        restored += item.quantity;
      }
    }

    return restored;
  });

  return getOrderById(id, actor);
}

export async function cancelOrder(
  id: string,
  reason: string,
  actor: TokenPayload,
) {
  const order = await OrderModel.findById(toObjectId(id)).exec();

  if (!order) {
    throw new ApiError('Order not found', HTTP.NOT_FOUND);
  }

  assertCanView(actor, order);

  if (
    actor.role === UserRole.CUSTOMER &&
    !CUSTOMER_CANCELLABLE.includes(order.status as OrderStatus)
  ) {
    throw new ApiError(
      'This order can no longer be cancelled',
      HTTP.BAD_REQUEST,
    );
  }

  return updateOrderStatus(id, OrderStatus.CANCELLED, reason, actor);
}

export async function getOrderTimeline(id: string, actor: TokenPayload) {
  const order = await getOrderById(id, actor);

  return order.statusHistory;
}

export async function getOrderStats(actor: TokenPayload) {
  const match: Record<string, unknown> = {};

  if (actor.role === UserRole.WHOLESALER) {
    match.wholesalerId = toObjectId(actor.userId);
  }

  if (actor.role === UserRole.CUSTOMER) {
    match.customerId = toObjectId(actor.userId);
  }

  const [byStatus, totals] = await Promise.all([
    OrderModel.aggregate<{ _id: string; count: number }>([
      { $match: match },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    OrderModel.aggregate<{ _id: null; revenue: number; orders: number }>([
      {
        $match: {
          ...match,
          status: { $nin: [OrderStatus.CANCELLED, OrderStatus.REJECTED] },
        },
      },
      {
        $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } },
      },
    ]),
  ]);

  const statusCounts: Record<string, number> = {};

  for (const entry of byStatus) {
    statusCounts[entry._id] = entry.count;
  }

  return {
    statusCounts,
    revenue: totals[0]?.revenue ?? 0,
    orders: totals[0]?.orders ?? 0,
  };
}
