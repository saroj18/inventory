import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  hint?: React.ReactNode;
  trend?: { label: string; positive?: boolean };
  isLoading?: boolean;
  accent?: "primary" | "success" | "warning" | "info" | "destructive";
  className?: string;
}

const ACCENT_CLASSES: Record<NonNullable<StatCardProps["accent"]>, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/12 text-success",
  warning: "bg-warning/18 text-warning-foreground",
  info: "bg-info/12 text-info",
  destructive: "bg-destructive/10 text-destructive",
};

export function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  trend,
  isLoading,
  accent = "primary",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("gap-3 py-5", className)}>
      <div className="flex items-start justify-between gap-3 px-5">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {isLoading ? (
            <Skeleton className="h-8 w-24" />
          ) : (
            <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
          )}
        </div>
        {Icon ? (
          <span
            className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", ACCENT_CLASSES[accent])}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      {(hint || trend) && (
        <div className="flex flex-wrap items-center gap-2 px-5 text-xs text-muted-foreground">
          {trend ? (
            <span
              className={cn(
                "font-medium",
                trend.positive ? "text-success" : "text-destructive",
              )}
            >
              {trend.label}
            </span>
          ) : null}
          {hint ? <span>{hint}</span> : null}
        </div>
      )}
    </Card>
  );
}
