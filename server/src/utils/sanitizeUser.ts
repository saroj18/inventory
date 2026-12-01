export interface SanitizableUser {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isActive?: boolean;
  avatarUrl?: string;
  businessName?: string;
  address?: unknown;
  createdAt?: Date;
  updatedAt?: Date;
}

export function sanitizeUser<T extends SanitizableUser>(user: T) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone ?? '',
    role: user.role,
    isActive: Boolean(user.isActive),
    avatarUrl: user.avatarUrl ?? '',
    businessName: user.businessName ?? '',
    address: user.address ?? null,
    createdAt: user.createdAt?.toISOString?.() ?? null,
    updatedAt: user.updatedAt?.toISOString?.() ?? null,
  };
}
