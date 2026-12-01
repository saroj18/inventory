import { Types } from 'mongoose';
import { HTTP } from '../../constants/httpStatus.js';
import { UserRole } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type { TokenPayload } from '../../utils/token.js';

import { CustomerProfileModel } from './customer.model.js';
import type { PaginationInputLike } from '../wholesalers/wholesaler.type.js';
import type {
  CreateCustomerProfileInput,
  UpdateCustomerProfileInput,
} from './customer.validation.js';

function toObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError('Invalid identifier', HTTP.BAD_REQUEST);
  }

  return new Types.ObjectId(id);
}

function assertOwnerOrAdmin(actor: TokenPayload, userId: string): void {
  if (actor.role !== UserRole.ADMIN && actor.userId !== userId) {
    throw new ApiError(
      'You can only manage your own customer profile',
      HTTP.FORBIDDEN,
    );
  }
}

export async function createProfile(
  userId: string,
  input: CreateCustomerProfileInput,
  actor: TokenPayload,
) {
  assertOwnerOrAdmin(actor, userId);

  const existing = await CustomerProfileModel.findOne({
    userId: toObjectId(userId),
  }).exec();

  if (existing) {
    throw new ApiError('Customer profile already exists', HTTP.CONFLICT);
  }

  const profile = await CustomerProfileModel.create({
    ...input,
    userId: toObjectId(userId),
  });

  return profile;
}

export async function getProfile(userId: string, actor: TokenPayload) {
  assertOwnerOrAdmin(actor, userId);

  const profile = await CustomerProfileModel.findOne({
    userId: toObjectId(userId),
  })
    .lean()
    .exec();

  if (!profile) {
    throw new ApiError('Customer profile not found', HTTP.NOT_FOUND);
  }

  return profile;
}

export async function listProfiles(
  query: PaginationInputLike & { userId?: string },
) {
  const { page, limit, skip } = getPagination(query.page, query.limit);

  const filter: Record<string, unknown> = query.userId
    ? { userId: toObjectId(query.userId) }
    : {};

  const [profiles, total] = await Promise.all([
    CustomerProfileModel.find(filter)
      .populate('userId', 'name email phone isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(),
    CustomerProfileModel.countDocuments(filter).exec(),
  ]);

  return { profiles, meta: getPaginationMeta(total, page, limit) };
}

export async function updateProfile(
  userId: string,
  input: UpdateCustomerProfileInput,
  actor: TokenPayload,
) {
  assertOwnerOrAdmin(actor, userId);

  const profile = await CustomerProfileModel.findOneAndUpdate(
    { userId: toObjectId(userId) },
    { $set: input },
    { new: true, runValidators: true },
  )
    .lean()
    .exec();

  if (!profile) {
    throw new ApiError('Customer profile not found', HTTP.NOT_FOUND);
  }

  return profile;
}
