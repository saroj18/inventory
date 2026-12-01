import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FullPageLoader } from "@/components/common/loading";
import { useAuth } from "@/features/auth/auth-context";
import { getRoleHome } from "@/features/auth/role-home";
import type { UserRole } from "@/types/user";

export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <FullPageLoader />;
  if (user) return <Navigate to={getRoleHome(user.role)} replace />;

  return <Outlet />;
}

export function RoleRoute({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={getRoleHome(user.role)} replace />;

  return <>{children}</>;
}

export function RootRedirect() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <FullPageLoader />;
  return <Navigate to={user ? getRoleHome(user.role) : "/login"} replace />;
}
