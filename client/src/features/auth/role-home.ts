import type { UserRole } from "@/types/user";

const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  wholesaler: "/wholesaler/dashboard",
  customer: "/customer/dashboard",
};

const ROLE_PREFIX: Record<UserRole, string> = {
  admin: "/admin",
  wholesaler: "/wholesaler",
  customer: "/customer",
};

export function getRoleHome(role: UserRole): string {
  return ROLE_HOME[role];
}

export function isPathForRole(path: string, role: UserRole): boolean {
  const prefix = ROLE_PREFIX[role];
  return path === prefix || path.startsWith(`${prefix}/`);
}

/**
 * Only honor a post-login redirect if it belongs to the signed-in role,
 * otherwise send the user to their own dashboard.
 */
export function resolvePostLoginRedirect(from: string | undefined, role: UserRole): string {
  if (from && isPathForRole(from, role)) return from;
  return getRoleHome(role);
}
