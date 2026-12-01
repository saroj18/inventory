import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  ReceiptText,
  ShoppingCart,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/types/user';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Wholesalers', to: '/admin/wholesalers', icon: Store },
    { label: 'Products', to: '/admin/products', icon: Package },
    { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
  ],
  wholesaler: [
    { label: 'Dashboard', to: '/wholesaler/dashboard', icon: LayoutDashboard },
    { label: 'Products', to: '/wholesaler/products', icon: Package },
    { label: 'Customers', to: '/wholesaler/customers', icon: UserRound },
    { label: 'Orders', to: '/wholesaler/orders', icon: ClipboardList },
  ],
  customer: [
    { label: 'Dashboard', to: '/customer/dashboard', icon: LayoutDashboard },
    { label: 'Shop', to: '/customer/products', icon: Store },
    { label: 'Cart', to: '/customer/cart', icon: ShoppingCart },
    { label: 'Orders', to: '/customer/orders', icon: ReceiptText },
    { label: 'Profile', to: '/customer/profile', icon: UserRound },
  ],
};

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  users: 'Users',
  wholesalers: 'Wholesalers',
  products: 'Products',
  inventory: 'Inventory',
  customers: 'Customers',
  orders: 'Orders',
  reports: 'Reports',
  cart: 'Cart',
  checkout: 'Checkout',
  profile: 'Profile',
  new: 'Add',
  edit: 'Edit',
  transactions: 'Transactions',
};

const ROLE_PREFIX_LABEL: Record<string, string> = {
  admin: 'Admin',
  wholesaler: 'Wholesaler',
  customer: 'Customer',
};

function titleCase(value: string) {
  return value
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function looksLikeId(segment: string) {
  return /^[0-9a-fA-F]{16,}$/.test(segment) || /^\d+$/.test(segment);
}

export interface Crumb {
  label: string;
  href?: string;
}

export function getBreadcrumbs(pathname: string): Crumb[] {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return [];

  const [role, ...rest] = parts;
  const crumbs: Crumb[] = [
    {
      label: ROLE_PREFIX_LABEL[role] ?? 'Home',
      href: rest.length > 0 ? `/${role}/dashboard` : undefined,
    },
  ];

  rest.forEach((segment, index) => {
    const isLast = index === rest.length - 1;
    const href = `/${[role, ...rest.slice(0, index + 1)].join('/')}`;
    const label =
      SEGMENT_LABELS[segment] ??
      (looksLikeId(segment) ? 'Details' : titleCase(segment));
    crumbs.push({ label, href: isLast ? undefined : href });
  });

  return crumbs;
}

export function getSectionTitle(pathname: string, nav: NavItem[]): string {
  const match = [...nav]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
  return match?.label ?? 'Dashboard';
}
