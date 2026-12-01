export enum UserRole {
  ADMIN = 'Admin',
  WHOLESALER = 'Wholesaler',
  CUSTOMER = 'Customer',
}

export const USER_ROLES: string[] = Object.values(UserRole);
