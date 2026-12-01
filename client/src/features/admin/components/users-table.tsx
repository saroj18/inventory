import { Eye, UserCheck, UserX } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/common/data-table";
import { AccountStatusBadge, RoleBadge } from "@/components/common/status-badge";
import { formatDate, getInitials } from "@/lib/utils";
import type { User } from "@/types/user";

interface UsersTableProps {
  users: User[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onView?: (user: User) => void;
  onToggleStatus?: (user: User) => void;
  togglingId?: string;
  showRole?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function UsersTable({
  users,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onView,
  onToggleStatus,
  togglingId,
  showRole = true,
  emptyTitle = "No users found",
  emptyDescription = "Try adjusting your search or filters.",
  emptyAction,
}: UsersTableProps) {
  const columns: DataTableColumn<User>[] = [
    {
      key: "user",
      header: "User",
      cell: (user) => (
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
  ];

  if (showRole) {
    columns.push({
      key: "role",
      header: "Role",
      hideBelow: "sm",
      cell: (user) => <RoleBadge role={user.role} />,
    });
  }

  columns.push(
    {
      key: "status",
      header: "Status",
      cell: (user) => <AccountStatusBadge isActive={user.isActive} />,
    },
    {
      key: "joined",
      header: "Joined",
      hideBelow: "lg",
      cell: (user) => (
        <span className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</span>
      ),
    },
  );

  if (onView || onToggleStatus) {
    columns.push({
      key: "actions",
      header: "",
      className: "text-right",
      cell: (user) => (
        <div className="flex items-center justify-end gap-1">
          {onView ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onView(user)}
              aria-label={`View ${user.name}`}
            >
              <Eye />
            </Button>
          ) : null}
          {onToggleStatus ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onToggleStatus(user)}
              disabled={togglingId === user._id}
              aria-label={user.isActive ? `Deactivate ${user.name}` : `Activate ${user.name}`}
              className={user.isActive ? "text-muted-foreground hover:text-destructive" : "text-success"}
            >
              {user.isActive ? <UserX /> : <UserCheck />}
            </Button>
          ) : null}
        </div>
      ),
    });
  }

  return (
    <DataTable
      columns={columns}
      data={users}
      getRowId={(user) => user._id}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      onRetry={onRetry}
      onRowClick={onView}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
    />
  );
}
