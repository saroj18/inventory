import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getBreadcrumbs, getSectionTitle, type NavItem } from "@/components/layout/nav-config";
import { useAuth } from "@/features/auth/auth-context";
import { ROLE_LABELS } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { UserRole } from "@/types/user";

interface HeaderProps {
  nav: NavItem[];
  role: UserRole;
  collapsed: boolean;
  onOpenMobile: () => void;
  onToggleCollapse: () => void;
  onLogout: () => void;
}

export function Header({
  nav,
  role,
  collapsed,
  onOpenMobile,
  onToggleCollapse,
  onLogout,
}: HeaderProps) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const title = getSectionTitle(location.pathname, nav);
  const breadcrumbs = getBreadcrumbs(location.pathname);

  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
        >
          <Menu />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>

        <div className="min-w-0 flex-1">
          <nav aria-label="Breadcrumb" className="hidden sm:block">
            <ol className="flex items-center gap-1 text-xs text-muted-foreground">
              {breadcrumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                  {index > 0 ? <ChevronRight className="size-3" aria-hidden="true" /> : null}
                  {crumb.href ? (
                    <Link to={crumb.href} className="transition-colors hover:text-foreground">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h2 className="truncate text-base font-semibold text-foreground sm:text-lg">{title}</h2>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex items-center gap-2 rounded-full border border-transparent p-1 pr-2 outline-none transition-colors",
                "hover:border-border hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/40",
              )}
              aria-label="Open user menu"
            >
              <Avatar className="size-8">
                <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-32 truncate text-sm font-medium sm:block">
                {user?.name}
              </span>
              <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col gap-0.5">
                <span className="truncate text-sm font-semibold text-foreground">
                  {user?.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
                {user ? (
                  <span className="mt-1 text-xs text-muted-foreground">
                    {ROLE_LABELS[user.role]}
                  </span>
                ) : null}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {role === "customer" ? (
              <DropdownMenuItem onSelect={() => navigate("/customer/profile")}>
                <UserRound />
                Profile settings
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem variant="destructive" onSelect={onLogout}>
              <LogOut />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
