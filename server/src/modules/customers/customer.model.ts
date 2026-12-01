import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

export interface CustomerProfile {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  dateOfBirth?: Date;
  preferredCategories: Types.ObjectId[];
  loyaltyPoints: number;
  totalOrders: number;
  createdAt: Date;
  updatedAt: Date;
}

export type CustomerProfileDocument = HydratedDocument<CustomerProfile>;

const customerProfileSchema = new Schema<CustomerProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    dateOfBirth: { type: Date },
    totalOrders: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false },
);

export const CustomerProfileModel = model<CustomerProfile>(
  'CustomerProfile',
  customerProfileSchema,
);
