import { HTTP } from '../../constants/httpStatus.js';
import {
  ApiResponse,
  ZodApiError,
  asyncHandler,
  getRequestMeta,
} from '../../utils/index.js';
import { idParamSchema } from '../users/user.validation.js';
import {
  createCustomerProfileSchema,
  customerQuerySchema,
  updateCustomerProfileSchema,
} from './customer.validation.js';
import * as customersService from './customers.service.js';

const create = asyncHandler(async (req, res) => {
  const parsed = createCustomerProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const profile = await customersService.createProfile(
    req.auth!.userId,
    parsed.data,
    req.auth!,
  );

  res
    .status(HTTP.CREATED)
    .json(
      new ApiResponse(
        'Customer profile created successfully',
        HTTP.CREATED,
        profile,
      ).toJSON(),
    );
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await customersService.getProfile(
    req.auth!.userId,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Customer profile fetched successfully',
        HTTP.OK,
        profile,
      ).toJSON(),
    );
});

const updateMe = asyncHandler(async (req, res) => {
  const parsed = updateCustomerProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const profile = await customersService.updateProfile(
    req.auth!.userId,
    parsed.data,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Customer profile updated successfully',
        HTTP.OK,
        profile,
      ).toJSON(),
    );
});

const list = asyncHandler(async (req, res) => {
  const parsed = customerQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const result = await customersService.listProfiles(parsed.data);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Customers fetched successfully',
        HTTP.OK,
        result.profiles,
        result.meta,
      ).toJSON(),
    );
});

const getByUserId = asyncHandler(async (req, res) => {
  const parsed = idParamSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const profile = await customersService.getProfile(parsed.data.id, req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Customer profile fetched successfully',
        HTTP.OK,
        profile,
      ).toJSON(),
    );
});

export const customersController = {
  create,
  getMe,
  updateMe,
  list,
  getByUserId,
};
