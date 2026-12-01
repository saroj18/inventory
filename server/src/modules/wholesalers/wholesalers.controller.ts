import { HTTP } from '../../constants/httpStatus.js';
import {
  ApiResponse,
  ZodApiError,
  asyncHandler,
  getRequestMeta,
} from '../../utils/index.js';
import { idParamSchema } from '../users/user.validation.js';
import {
  createWholesalerProfileSchema,
  updateWholesalerProfileSchema,
  verifyWholesalerSchema,
  wholesalerQuerySchema,
} from './wholesaler.validation.js';
import * as wholesalersService from './wholesalers.service.js';

const create = asyncHandler(async (req, res) => {
  const parsed = createWholesalerProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const profile = await wholesalersService.createProfile(
    req.auth!.userId,
    parsed.data,
    req.auth!,
    getRequestMeta(req),
  );

  res
    .status(HTTP.CREATED)
    .json(
      new ApiResponse(
        'Wholesaler profile created successfully',
        HTTP.CREATED,
        profile,
      ).toJSON(),
    );
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await wholesalersService.getProfile(
    req.auth!.userId,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Wholesaler profile fetched successfully',
        HTTP.OK,
        profile,
      ).toJSON(),
    );
});

const updateMe = asyncHandler(async (req, res) => {
  const parsed = updateWholesalerProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const profile = await wholesalersService.updateProfile(
    req.auth!.userId,
    parsed.data,
    req.auth!,
    getRequestMeta(req),
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Wholesaler profile updated successfully',
        HTTP.OK,
        profile,
      ).toJSON(),
    );
});

const list = asyncHandler(async (req, res) => {
  const parsed = wholesalerQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const result = await wholesalersService.listProfiles(parsed.data);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Wholesalers fetched successfully',
        HTTP.OK,
        result.profiles,
        result.meta,
      ).toJSON(),
    );
});

const getPublic = asyncHandler(async (req, res) => {
  const parsed = idParamSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const data = await wholesalersService.getPublicProfile(parsed.data.id);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Wholesaler fetched successfully',
        HTTP.OK,
        data,
      ).toJSON(),
    );
});

const verify = asyncHandler(async (req, res) => {
  const params = idParamSchema.safeParse(req.params);

  const body = verifyWholesalerSchema.safeParse(req.body);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const profile = await wholesalersService.verifyProfile(
    params.data.id,
    body.data.isVerified,
    getRequestMeta(req),
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Wholesaler verification status updated',
        HTTP.OK,
        profile,
      ).toJSON(),
    );
});

export const wholesalersController = {
  create,
  getMe,
  updateMe,
  list,
  getPublic,
  verify,
};
