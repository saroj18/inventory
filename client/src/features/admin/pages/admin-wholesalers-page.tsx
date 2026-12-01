import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { SearchInput } from "@/components/common/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useSetUserActive, useUsers } from "@/hooks/use-users";
import { PAGE_SIZE } from "@/lib/constants";
import { getErrorMessage } from "@/lib/utils";
import type { User } from "@/types/user";
import { WholesalerDetailDialog } from "@/features/admin/components/wholesaler-detail-dialog";
import { UsersTable } from "@/features/admin/components/users-table";

export function AdminWholesalersPage() {
  const [search, setSearch] = useState("");
  const [selectedWholesaler, setSelectedWholesaler] = useState<User | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);

  const debouncedSearch = useDebouncedValue(search, 350);
  const setUserActive = useSetUserActive();

  const { data, isLoading, isError, error, refetch } = useUsers({
    search: debouncedSearch,
    role: "wholesaler",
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
        statusTarget.isActive
          ? `${statusTarget.name} deactivated`
          : `${statusTarget.name} activated`,
      );
      setStatusTarget(null);
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError, "Unable to update account status."));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Wholesaler management"
        description="Monitor wholesaler accounts, their catalogs and order activity."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search wholesalers…"
          className="sm:max-w-xs"
          ariaLabel="Search wholesalers"
        />
      </div>

      <UsersTable
        users={data?.items ?? []}
        isLoading={isLoading}
        isError={isError}
        errorMessage={getErrorMessage(error, "Unable to load wholesalers.")}
        onRetry={() => void refetch()}
        showRole={false}
        onView={setSelectedWholesaler}
        onToggleStatus={setStatusTarget}
        togglingId={setUserActive.isPending ? statusTarget?._id : undefined}
        emptyTitle="No wholesalers found"
        emptyDescription="Wholesaler accounts provisioned by the platform will appear here."
      />

      <WholesalerDetailDialog
        wholesaler={selectedWholesaler}
        open={Boolean(selectedWholesaler)}
        onOpenChange={(open) => {
          if (!open) setSelectedWholesaler(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        title={statusTarget?.isActive ? "Deactivate wholesaler" : "Activate wholesaler"}
        description={
          statusTarget ? (
            <span>
              Are you sure you want to {statusTarget.isActive ? "deactivate" : "activate"}{" "}
              <span className="font-medium text-foreground">
                {statusTarget.businessName || statusTarget.name}
              </span>
              ?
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
