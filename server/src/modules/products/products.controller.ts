import type { Request } from 'express';
import { HTTP } from '../../constants/httpStatus.js';
import {
  ApiError,
  ApiResponse,
  ZodApiError,
  asyncHandler,
  getRequestMeta,
} from '../../utils/index.js';
import { idParamSchema } from '../users/user.validation.js';
import {
  createProductSchema,
  updateProductSchema,
} from './product.validation.js';
import * as productsService from './products.service.js';

const create = asyncHandler(async (req, res) => {
  const parsed = createProductSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const product = await productsService.createProduct(parsed.data, req.auth!);

  res
    .status(HTTP.CREATED)
    .json(
      new ApiResponse(
        'Product created successfully',
        HTTP.CREATED,
        product,
      ).toJSON(),
    );
});

const list = asyncHandler(async (req, res) => {
  const result = await productsService.listProducts(req.query);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Products fetched successfully',
        HTTP.OK,
        result.products,
      ).toJSON(),
    );
});

const getMyProducts = asyncHandler(async (req, res) => {
  const result = await productsService.getMyProducts(
    req.auth!.userId,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Products fetched successfully',
        HTTP.OK,
        result.products,
      ).toJSON(),
    );
});

const getBySlug = asyncHandler(async (req, res) => {
  if (!req.params.slug) {
    throw new ApiError('Product slug is required', HTTP.BAD_REQUEST);
  }

  const product = await productsService.getProductBySlug(req.params.slug ?? '');

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Product fetched successfully',
        HTTP.OK,
        product,
      ).toJSON(),
    );
});

const getById = asyncHandler(async (req, res) => {
  const parsed = idParamSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const product = await productsService.getProductById(parsed.data.id);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Product fetched successfully',
        HTTP.OK,
        product,
      ).toJSON(),
    );
});

const update = asyncHandler(async (req, res) => {
  const params = idParamSchema.safeParse(req.params);

  const body = updateProductSchema.safeParse(req.body);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const product = await productsService.updateProduct(
    params.data.id,
    body.data,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Product updated successfully',
        HTTP.OK,
        product,
      ).toJSON(),
    );
});

const remove = asyncHandler(async (req, res) => {
  const parsed = idParamSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const product = await productsService.deleteProduct(
    parsed.data.id,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Product archived successfully',
        HTTP.OK,
        product,
      ).toJSON(),
    );
});

export const productsController = {
  create,
  list,
  getMyProducts,
  getBySlug,
  getById,
  update,
  remove,
};
