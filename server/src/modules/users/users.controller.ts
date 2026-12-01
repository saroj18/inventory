import type { Request } from 'express';
import { HTTP } from '../../constants/httpStatus.js';
import {
  ApiResponse,
  ZodApiError,
  asyncHandler,
  getRequestMeta,
} from '../../utils/index.js';
import * as usersService from './users.service.js';
import {
  changeRoleSchema,
  idParamSchema,
  setActiveSchema,
  updateUserSchema,
  userQuerySchema,
} from './user.validation.js';

function parseQuery(req: Request) {
  const parsed = userQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  return parsed.data;
}

const list = asyncHandler(async (req, res) => {
  const result = await usersService.listUsers(parseQuery(req));

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Users fetched successfully',
        HTTP.OK,
        result.users,
        result.meta,
      ).toJSON(),
    );
});

const getById = asyncHandler(async (req, res) => {
  const parsed = idParamSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const user = await usersService.getUserById(parsed.data.id, req.auth!);

  res
    .status(HTTP.OK)
    .json(new ApiResponse('User fetched successfully', HTTP.OK, user).toJSON());
});

const update = asyncHandler(async (req, res) => {
  const params = idParamSchema.safeParse(req.params);

  const body = updateUserSchema.safeParse(req.body);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const user = await usersService.updateUser(
    params.data.id,
    body.data,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(new ApiResponse('User updated successfully', HTTP.OK, user).toJSON());
});

const updateMe = asyncHandler(async (req, res) => {
  const body = updateUserSchema.safeParse(req.body);

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const user = await usersService.updateUser(
    req.auth!.userId,
    body.data,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Profile updated successfully', HTTP.OK, user).toJSON(),
    );
});

const getMe = asyncHandler(async (req, res) => {
  const user = await usersService.getUserById(req.auth!.userId, req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Profile fetched successfully', HTTP.OK, user).toJSON(),
    );
});

const changeRole = asyncHandler(async (req, res) => {
  const params = idParamSchema.safeParse(req.params);

  const body = changeRoleSchema.safeParse(req.body);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const user = await usersService.changeRole(
    params.data.id,
    body.data,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('User role updated successfully', HTTP.OK, user).toJSON(),
    );
});

const setActive = asyncHandler(async (req, res) => {
  const params = idParamSchema.safeParse(req.params);

  const body = setActiveSchema.safeParse(req.body);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const user = await usersService.setActive(
    params.data.id,
    body.data.isActive,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        body.data.isActive
          ? 'User activated successfully'
          : 'User deactivated successfully',
        HTTP.OK,
        user,
      ).toJSON(),
    );
});

const remove = asyncHandler(async (req, res) => {
  const params = idParamSchema.safeParse(req.params);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  await usersService.deleteUser(params.data.id, req.auth!);

  res
    .status(HTTP.OK)
    .json(new ApiResponse('User deleted successfully', HTTP.OK, null).toJSON());
});

export const usersController = {
  list,
  getById,
  update,
  updateMe,
  getMe,
  changeRole,
  setActive,
  remove,
};
