import { Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { env } from "@/lib/env";

interface LogoProps {
  collapsed?: boolean;
  className?: string;
  subtitle?: string;
}

export function Logo({ collapsed = false, className, subtitle = "Inventory & Orders" }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Package className="size-5" aria-hidden="true" />
      </span>
      {!collapsed ? (
        <div className="leading-tight">
          <span className="block text-sm font-semibold tracking-tight text-foreground">
            {env.appName}
          </span>
          <span className="block text-[11px] text-muted-foreground">{subtitle}</span>
        </div>
      ) : null}
    </div>
  );
}
