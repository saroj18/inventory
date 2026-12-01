import { model, Schema, type HydratedDocument, type Types } from 'mongoose';
import { ORDER_STATUSES, OrderStatus } from '../../constants/orderStatus.js';

export interface OrderItem {
  productId: Types.ObjectId;
  wholesalerId: Types.ObjectId;
  name: string;
  sku: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  changedAt: Date;
  changedBy?: Types.ObjectId;
  note: string;
}

export interface Order {
  _id: Types.ObjectId;
  customerId: Types.ObjectId;
  wholesalerId: Types.ObjectId;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  status: OrderStatus;
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
  idempotencyKey: string;
  notes: string;
  statusHistory: OrderStatusHistoryEntry[];
  cancelledAt?: Date;
  cancelReason?: string;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type OrderDocument = HydratedDocument<Order>;

const statusHistorySchema = new Schema<OrderStatusHistoryEntry>({
  status: { type: String, enum: ORDER_STATUSES, required: true },
  changedAt: { type: Date, default: Date.now },
  changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  note: { type: String, default: '' },
});

const orderItemSchema = new Schema<OrderItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    wholesalerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: { type: String, required: true },
    sku: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const orderSchema = new Schema<Order>(
  {
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    wholesalerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true,
      default: OrderStatus.PENDING,
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
      default: 'Pending',
    },
    notes: { type: String, default: '', trim: true },
    statusHistory: { type: [statusHistorySchema], default: [] },
    cancelledAt: { type: Date },
    cancelReason: { type: String, default: '' },
    deliveredAt: { type: Date },
  },
  { timestamps: true, versionKey: false },
);

orderSchema.index({ customerId: 1, createdAt: -1 });

orderSchema.index({ wholesalerId: 1, status: 1, createdAt: -1 });

orderSchema.index(
  { customerId: 1, idempotencyKey: 1, wholesalerId: 1 },
  {
    partialFilterExpression: { idempotencyKey: { $type: 'string' } },
  },
);

export const OrderModel = model<Order>('Order', orderSchema);
