import { Types } from 'mongoose';
import { HTTP } from '../../constants/httpStatus.js';
import { UserRole } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import { sanitizeUser as toPublic } from '../../utils/sanitizeUser.js';
import type { TokenPayload } from '../../utils/token.js';

import { RefreshTokenModel } from '../auth/auth.model.js';
import { CustomerProfileModel } from '../customers/customer.model.js';
import { WholesalerProfileModel } from '../wholesalers/wholesaler.model.js';
import { UserModel } from './user.model.js';
import type {
  ChangeRoleInput,
  UpdateUserInput,
  UserQueryInput,
} from './user.validation.js';

function toObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError('Invalid user identifier', HTTP.BAD_REQUEST);
  }

  return new Types.ObjectId(id);
}

function assertSelfOrAdmin(actor: TokenPayload, targetId: string): void {
  if (actor.role !== UserRole.ADMIN && actor.userId !== targetId) {
    throw new ApiError('You can only access your own profile', HTTP.FORBIDDEN);
  }
}

export async function listUsers(query: UserQueryInput) {
  const { page, limit, skip } = getPagination(query.page, query.limit);

  const filter: Record<string, unknown> = {};

  if (query.role) {
    filter.role = query.role;
  }

  if (query.isActive !== undefined) {
    filter.isActive = query.isActive;
  }

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { phone: { $regex: query.search, $options: 'i' } },
    ];
  }

  const sort: Record<string, 1 | -1> =
    query.sort === 'name'
      ? { name: 1 }
      : query.sort === 'oldest'
        ? { createdAt: 1 }
        : { createdAt: -1 };

  const [users, total] = await Promise.all([
    UserModel.find(filter).sort(sort).skip(skip).limit(limit).lean().exec(),
    UserModel.countDocuments(filter).exec(),
  ]);

  return {
    users: users.map((user) => toPublic(user)),
    meta: getPaginationMeta(total, page, limit),
  };
}

export async function getUserById(id: string, actor: TokenPayload) {
  assertSelfOrAdmin(actor, id);

  const user = await UserModel.findById(toObjectId(id)).lean().exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  return toPublic(user);
}

export async function updateUser(
  id: string,
  input: UpdateUserInput,
  actor: TokenPayload,
) {
  assertSelfOrAdmin(actor, id);

  const user = await UserModel.findByIdAndUpdate(
    toObjectId(id),
    { $set: input },
    { new: true },
  )
    .lean()
    .exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  return toPublic(user);
}

export async function changeRole(
  id: string,
  input: ChangeRoleInput,
  actor: TokenPayload,
) {
  if (actor.role !== UserRole.ADMIN) {
    throw new ApiError('Only admins can change user roles', HTTP.FORBIDDEN);
  }

  const user = await UserModel.findByIdAndUpdate(
    toObjectId(id),
    { $set: { role: input.role } },
    { new: true },
  )
    .lean()
    .exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  return toPublic(user);
}

export async function setActive(
  id: string,
  isActive: boolean,
  actor: TokenPayload,
) {
  if (actor.role !== UserRole.ADMIN) {
    throw new ApiError('Only admins can change account status', HTTP.FORBIDDEN);
  }

  const user = await UserModel.findByIdAndUpdate(
    toObjectId(id),
    { $set: { isActive } },
    { new: true },
  )
    .lean()
    .exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  return toPublic(user);
}

export async function deleteUser(id: string, actor: TokenPayload) {
  if (actor.role !== UserRole.ADMIN) {
    throw new ApiError('Only admins can delete users', HTTP.FORBIDDEN);
  }

  const objectId = toObjectId(id);

  const user = await UserModel.findByIdAndDelete(objectId).lean().exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  await Promise.all([
    RefreshTokenModel.deleteMany({ userId: objectId }),
    CustomerProfileModel.deleteOne({ userId: objectId }),
    WholesalerProfileModel.deleteOne({ userId: objectId }),
  ]);
}
