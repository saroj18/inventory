import { Badge, type BadgeProps } from "@/components/ui/badge";
import { ORDER_STATUS_META, ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";
import type { UserRole } from "@/types/user";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const meta = ORDER_STATUS_META[status];
  return (
    <Badge variant={meta.tone} className={className}>
      {meta.label}
    </Badge>
  );
}

const ROLE_TONE: Record<UserRole, BadgeProps["variant"]> = {
  admin: "default",
  wholesaler: "info",
  customer: "secondary",
};

export function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  return (
    <Badge variant={ROLE_TONE[role]} className={className}>
      {ROLE_LABELS[role]}
    </Badge>
  );
}

export function AccountStatusBadge({
  isActive,
  className,
}: {
  isActive: boolean;
  className?: string;
}) {
  return (
    <Badge variant={isActive ? "success" : "secondary"} className={className}>
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}

export function StockBadge({
  stock,
  threshold = 10,
  className,
}: {
  stock: number;
  threshold?: number;
  className?: string;
}) {
  if (stock <= 0) {
    return (
      <Badge variant="destructive" className={className}>
        Out of stock
      </Badge>
    );
  }
  if (stock <= threshold) {
    return (
      <Badge variant="warning" className={cn(className)}>
        Low · {stock}
      </Badge>
    );
  }
  return (
    <Badge variant="success" className={className}>
      {stock} in stock
    </Badge>
  );
}
