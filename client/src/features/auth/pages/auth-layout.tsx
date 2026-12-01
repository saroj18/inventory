import { CheckCircle2, Package } from "lucide-react";
import { Outlet } from "react-router-dom";
import { Logo } from "@/components/common/logo";
import { env } from "@/lib/env";

const HIGHLIGHTS = [
  "Real-time stock and inventory visibility",
  "End-to-end order lifecycle management",
  "Role-based access for admins, wholesalers and customers",
];

const COPYRIGHT_YEAR = new Date().getFullYear();

export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-80 rounded-full bg-white/5 blur-2xl" aria-hidden="true" />

        <div className="relative flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-white/15">
            <Package className="size-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">{env.appName}</p>
            <p className="text-[11px] text-primary-foreground/70">Inventory &amp; Orders</p>
          </div>
        </div>

        <div className="relative space-y-6">
          <h2 className="max-w-sm text-3xl font-semibold tracking-tight">
            The control center for your inventory and orders.
          </h2>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5 text-sm text-primary-foreground/90">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/60">
          © {COPYRIGHT_YEAR} {env.appName}. All rights reserved.
        </p>
      </div>

      <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
