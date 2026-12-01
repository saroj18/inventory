import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { FilterSelect } from "@/components/common/filter-select";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useSetUserActive, useUsers } from "@/hooks/use-users";
import { getErrorMessage } from "@/lib/utils";
import { PAGE_SIZE } from "@/lib/constants";
import type { User, UserRole } from "@/types/user";
import { UserDetailDialog } from "@/features/admin/components/user-detail-dialog";
import { UsersTable } from "@/features/admin/components/users-table";

const ROLE_OPTIONS = [
  { value: "all", label: "All roles" },
  { value: "admin", label: "Admins" },
  { value: "wholesaler", label: "Wholesalers" },
  { value: "customer", label: "Customers" },
];

const VALID_ROLES: (UserRole | "all")[] = ["all", "admin", "wholesaler", "customer"];

export function AdminUsersPage() {
  const [searchParams] = useSearchParams();
  const initialRoleParam = searchParams.get("role");
  const initialRole = VALID_ROLES.includes(initialRoleParam as UserRole)
    ? (initialRoleParam as UserRole)
    : "all";

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [role, setRole] = useState<UserRole | "all">(initialRole);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);

  const debouncedSearch = useDebouncedValue(search, 350);
  const setUserActive = useSetUserActive();

  const { data, isLoading, isError, error, refetch } = useUsers({
    search: debouncedSearch,
    role,
    page: 1,
    limit: PAGE_SIZE,
  });

  const handleConfirmToggle = async () => {
    if (!statusTarget) return;
    try {
      await setUserActive.mutateAsync({
        id: statusTarget._id,
        isActive: !statusTarget.isActive,
      });
      toast.success(
        statusTarget.isActive ? `${statusTarget.name} deactivated` : `${statusTarget.name} activated`,
      );
      setStatusTarget(null);
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError, "Unable to update account status."));
    }
  };

  const users = data?.items ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="User management"
        description="Search, review and manage every account on the platform."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name or email…"
          className="sm:max-w-xs"
          ariaLabel="Search users"
        />
        <FilterSelect
          value={role}
          onChange={(value) => setRole(value as UserRole | "all")}
          options={ROLE_OPTIONS}
          placeholder="Role"
          ariaLabel="Filter by role"
        />
      </div>

      <UsersTable
        users={users}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getErrorMessage(error, "Unable to load users.")}
        onRetry={() => void refetch()}
        onView={setSelectedUser}
        onToggleStatus={setStatusTarget}
        togglingId={setUserActive.isPending ? statusTarget?._id : undefined}
      />

      <UserDetailDialog
        user={selectedUser}
        open={Boolean(selectedUser)}
        onOpenChange={(open) => {
          if (!open) setSelectedUser(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        title={statusTarget?.isActive ? "Deactivate account" : "Activate account"}
        description={
          statusTarget ? (
            <span>
              Are you sure you want to {statusTarget.isActive ? "deactivate" : "activate"}{" "}
              <span className="font-medium text-foreground">{statusTarget.name}</span>?{" "}
              {statusTarget.isActive
                ? "They will no longer be able to sign in."
                : "They will regain access to their account."}
            </span>
          ) : null
        }
        confirmLabel={statusTarget?.isActive ? "Deactivate" : "Activate"}
        destructive={statusTarget?.isActive}
        isLoading={setUserActive.isPending}
        onConfirm={() => void handleConfirmToggle()}
      />
    </div>
  );
}
