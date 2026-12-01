import { model, Schema, type HydratedDocument, type Types } from 'mongoose';

export const PRODUCT_STATUSES = ['Active', 'Draft', 'Archived'] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface Product {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  images: string[];
  thumbnail: string;
  status: ProductStatus;
  tags: string[];
  attributes: Record<string, string>;
  sku: string;
  stock: number;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type ProductDocument = HydratedDocument<Product>;

const productSchema = new Schema<Product>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    description: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, default: '', trim: true, index: true },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, versionKey: false },
);

productSchema.index({ name: 'text', description: 'text', tags: 'text' });

productSchema.index({ categoryId: 1, status: 1, price: 1 });

productSchema.index({ createdBy: 1, status: 1 });

export const ProductModel = model<Product>('Product', productSchema);
