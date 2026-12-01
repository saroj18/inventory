import { Types } from 'mongoose';
import { HTTP } from '../../constants/httpStatus.js';
import { UserRole } from '../../constants/roles.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type { TokenPayload } from '../../utils/token.js';

import { UserModel } from '../users/user.model.js';
import { WholesalerProfileModel } from './wholesaler.model.js';
import type {
  CreateWholesalerProfileInput,
  UpdateWholesalerProfileInput,
} from './wholesaler.validation.js';
import type { PaginationInputLike } from './wholesaler.type.js';

function toObjectId(id: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new ApiError('Invalid identifier', HTTP.BAD_REQUEST);
  }

  return new Types.ObjectId(id);
}

function assertOwnerOrAdmin(actor: TokenPayload, userId: string): void {
  if (actor.role !== UserRole.ADMIN && actor.userId !== userId) {
    throw new ApiError(
      'You can only manage your own wholesaler profile',
      HTTP.FORBIDDEN,
    );
  }
}

export async function createProfile(
  userId: string,
  input: CreateWholesalerProfileInput,
  actor: TokenPayload,
) {
  assertOwnerOrAdmin(actor, userId);

  const user = await UserModel.findById(toObjectId(userId)).exec();

  if (!user) {
    throw new ApiError('User not found', HTTP.NOT_FOUND);
  }

  if (user.role !== UserRole.WHOLESALER) {
    throw new ApiError(
      'Only wholesalers can create a wholesaler profile',
      HTTP.FORBIDDEN,
    );
  }

  const existing = await WholesalerProfileModel.findOne({
    userId: user._id,
  }).exec();

  if (existing) {
    throw new ApiError('Wholesaler profile already exists', HTTP.CONFLICT);
  }

  const profile = await WholesalerProfileModel.create({
    ...input,
    userId: user._id,
    businessName: input.businessName || user.businessName || user.name,
  });

  return profile;
}

export async function getProfile(userId: string, actor: TokenPayload) {
  assertOwnerOrAdmin(actor, userId);

  const profile = await WholesalerProfileModel.findOne({
    userId: toObjectId(userId),
  })
    .lean()
    .exec();

  if (!profile) {
    throw new ApiError('Wholesaler profile not found', HTTP.NOT_FOUND);
  }

  return profile;
}

export async function listProfiles(
  query: PaginationInputLike & { isVerified?: boolean },
) {
  const { page, limit, skip } = getPagination(query.page, query.limit);

  const filter: Record<string, unknown> = {};

  if (query.isVerified !== undefined) {
    filter.isVerified = query.isVerified;
  }

  if (query.search) {
    filter.businessName = { $regex: query.search, $options: 'i' };
  }

  const [profiles, total] = await Promise.all([
    WholesalerProfileModel.find(filter)
      .populate('userId', 'name email phone avatarUrl isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec(),
    WholesalerProfileModel.countDocuments(filter).exec(),
  ]);

  return { profiles, meta: getPaginationMeta(total, page, limit) };
}

export async function updateProfile(
  userId: string,
  input: UpdateWholesalerProfileInput,
  actor: TokenPayload,
) {
  assertOwnerOrAdmin(actor, userId);

  const profile = await WholesalerProfileModel.findOneAndUpdate(
    { userId: toObjectId(userId) },
    { $set: input },
    { new: true, runValidators: true },
  )
    .lean()
    .exec();

  if (!profile) {
    throw new ApiError('Wholesaler profile not found', HTTP.NOT_FOUND);
  }

  return profile;
}

export async function verifyProfile(userId: string, isVerified: boolean) {
  const profile = await WholesalerProfileModel.findOneAndUpdate(
    { userId: toObjectId(userId) },
    { $set: { isVerified, verifiedAt: isVerified ? new Date() : undefined } },
    { new: true },
  )
    .lean()
    .exec();

  if (!profile) {
    throw new ApiError('Wholesaler profile not found', HTTP.NOT_FOUND);
  }

  return profile;
}

export async function getPublicProfile(wholesalerId: string) {
  const [profile, user] = await Promise.all([
    WholesalerProfileModel.findOne({ userId: toObjectId(wholesalerId) })
      .lean()
      .exec(),
    UserModel.findById(toObjectId(wholesalerId))
      .select('name businessName avatarUrl isActive')
      .lean()
      .exec(),
  ]);

  if (!profile) {
    throw new ApiError('Wholesaler profile not found', HTTP.NOT_FOUND);
  }

  return { profile, user };
}
