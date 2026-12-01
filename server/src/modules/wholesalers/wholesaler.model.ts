import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

export interface WholesalerProfile {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  businessName: string;
  businessType: string;
  taxId: string;
  registrationNumber: string;
  description: string;
  website: string;
  logoUrl: string;
  isVerified: boolean;
  verifiedAt?: Date;
  rating: number;
  totalSales: number;
  createdAt: Date;
  updatedAt: Date;
}

export type WholesalerProfileDocument = HydratedDocument<WholesalerProfile>;

const wholesalerProfileSchema = new Schema<WholesalerProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    businessName: { type: String, required: true, trim: true },
    businessType: { type: String, default: '', trim: true },
    taxId: { type: String, default: '', trim: true },
    registrationNumber: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    website: { type: String, default: '', trim: true },
    logoUrl: { type: String, default: '' },
    isVerified: { type: Boolean, default: false, index: true },
    verifiedAt: { type: Date },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalSales: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false },
);

export const WholesalerProfileModel = model<WholesalerProfile>(
  'WholesalerProfile',
  wholesalerProfileSchema,
);
