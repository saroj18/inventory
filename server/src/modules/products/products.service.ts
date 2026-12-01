import { Types } from 'mongoose';
import { HTTP } from '../../constants/httpStatus.js';
import { UserRole } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateSlug } from '../../utils/generateSlug.js';
import type { TokenPayload } from '../../utils/token.js';
import { ProductModel } from './product.model.js';
import { saveUploadedImages } from './productImages.service.js';
import type {
  CreateProductInput,
  UpdateProductInput,
} from './product.validation.js';
import type { PaginationInputLike } from '../wholesalers/wholesaler.type.js';

function toObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError('Invalid identifier', HTTP.BAD_REQUEST);
  }

  return new Types.ObjectId(id);
}

function assertOwnerOrAdmin(actor: TokenPayload, ownerId: string): void {
  if (actor.role !== UserRole.ADMIN && actor.userId !== ownerId) {
    throw new ApiError('You can only manage your own products', HTTP.FORBIDDEN);
  }
}

function uniqueSlug(name: string): string {
  const base = generateSlug(name) || 'product';

  return `${base}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export interface ProductQuery extends PaginationInputLike {
  categoryId?: string;
  status?: 'Active' | 'Draft' | 'Archived';
  minPrice?: number;
  maxPrice?: number;
  wholesalerId?: string;
  inStock?: boolean;
  sort?: string;
}

export async function createProduct(
  input: CreateProductInput,
  actor: TokenPayload,
) {
  let ownerId = actor.userId;

  if (actor.role === UserRole.ADMIN && input.wholesalerId) {
    ownerId = input.wholesalerId;
  } else if (
    actor.role !== UserRole.ADMIN &&
    actor.role !== UserRole.WHOLESALER
  ) {
    throw new ApiError('Only wholesalers can create products', HTTP.FORBIDDEN);
  }

  const product = await ProductModel.create({
    name: input.name,
    description: input.description,
    price: input.price,
    category: input.category,
    sku: input.sku,
    slug: uniqueSlug(input.name),
    createdBy: toObjectId(ownerId),
    stock: input.stock ?? 0,
  });

  return product;
}

export async function listProducts(query: any) {
  if (query.search) {
    query.search = query.search.trim();
  }
  const [products, total] = await Promise.all([
    ProductModel.find({ name: { $regex: query.search || '', $options: 'i' } }),
    ProductModel.countDocuments(),
  ]);

  return { products };
}

export async function getProductById(id: string) {
  const product = await ProductModel.findById(toObjectId(id));

  if (!product) {
    throw new ApiError('Product not found', HTTP.NOT_FOUND);
  }

  return product;
}

export async function getProductBySlug(slug: string) {
  const product = await ProductModel.findOne({ slug: slug.toLowerCase() })
    .populate('categoryId', 'name slug')
    .lean()
    .exec();

  if (!product) {
    throw new ApiError('Product not found', HTTP.NOT_FOUND);
  }

  return product;
}

export async function getMyProducts(wholesalerId: string, actor: TokenPayload) {
  assertOwnerOrAdmin(actor, wholesalerId);

  const products = await ProductModel.find({
    createdBy: toObjectId(wholesalerId),
  });

  return { products };
}

export async function updateProduct(
  id: string,
  input: UpdateProductInput,
  actor: TokenPayload,
) {
  const product = await ProductModel.findById(toObjectId(id)).exec();

  if (!product) {
    throw new ApiError('Product not found', HTTP.NOT_FOUND);
  }

  assertOwnerOrAdmin(actor, product.createdBy.toString());

  const changes: UpdateProductInput = { ...input };

  delete changes.wholesalerId;

  Object.assign(product, {
    ...changes,
    updatedBy: toObjectId(actor.userId),
  });

  await product.save();

  return product;
}

export async function deleteProduct(id: string, actor: TokenPayload) {
  const product = await ProductModel.findById(toObjectId(id)).exec();

  if (!product) {
    throw new ApiError('Product not found', HTTP.NOT_FOUND);
  }

  assertOwnerOrAdmin(actor, product.createdBy.toString());

  const deleteProduct = await ProductModel.deleteOne({
    _id: product._id,
  });

  return deleteProduct;
}
