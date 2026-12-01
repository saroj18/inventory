import { model, Schema, type HydratedDocument, type Types } from 'mongoose';
import { USER_ROLES, UserRole } from '../../constants/roles.js';

export interface User {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl: string;
  businessName: string;
  activationTokenHash?: string;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<User>;

const userSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, default: '', trim: true },
    password: { type: String, required: true, select: false, minlength: 8 },
    role: {
      type: String,
      enum: USER_ROLES,
      required: true,
      default: UserRole.CUSTOMER,
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    avatarUrl: { type: String, default: '' },
    businessName: { type: String, default: '', trim: true },
    activationTokenHash: { type: String, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
  },
  { timestamps: true, versionKey: false },
);

userSchema.index({ role: 1, isActive: 1 });

userSchema.index({ createdAt: -1 });

export const UserModel = model<User>('User', userSchema);
