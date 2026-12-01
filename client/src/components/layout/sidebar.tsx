import { LogOut } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Logo } from "@/components/common/logo";
import { getRoleHome } from "@/features/auth/role-home";
import { ROLE_LABELS } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { NavItem } from "@/components/layout/nav-config";
import type { User, UserRole } from "@/types/user";

interface SidebarContentProps {
  nav: NavItem[];
  role: UserRole;
  user: User;
  collapsed?: boolean;
  onNavigate?: () => void;
  onLogout: () => void;
}

function navClasses(collapsed: boolean, isActive: boolean) {
  return cn(
    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    collapsed && "justify-center px-0",
    isActive
      ? "bg-primary/10 text-primary"
      : "text-sidebar-foreground hover:bg-accent hover:text-accent-foreground",
  );
}

export function SidebarContent({
  nav,
  role,
  user,
  collapsed = false,
  onNavigate,
  onLogout,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-sidebar-border px-4",
          collapsed && "justify-center px-2",
        )}
      >
        <Link to={getRoleHome(role)} aria-label="Go to dashboard">
          <Logo collapsed={collapsed} />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
        {nav.map((item) => {
          const Icon = item.icon;

          if (collapsed) {
            return (
              <Tooltip key={item.to}>
                <TooltipTrigger asChild>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    aria-label={item.label}
                    className={({ isActive }) => navClasses(true, isActive)}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden="true" />
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) => navClasses(false, isActive)}
            >
              {({ isActive }) => (
                <>
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                  {isActive ? (
                    <span className="ml-auto size-1.5 rounded-full bg-primary" aria-hidden="true" />
                  ) : null}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg px-1 py-2",
            collapsed && "justify-center px-0",
          )}
        >
          <Avatar className="size-9">
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</p>
            </div>
          ) : null}
        </div>
        <Button
          variant="ghost"
          onClick={onLogout}
          className={cn(
            "mt-1 w-full justify-start gap-3 text-muted-foreground hover:text-destructive",
            collapsed && "justify-center px-0",
          )}
          aria-label="Sign out"
        >
          <LogOut className="size-4" />
          {!collapsed ? <span>Sign out</span> : null}
        </Button>
      </div>
    </div>
  );
}
