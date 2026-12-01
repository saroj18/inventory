import { DetailField, DetailGrid } from "@/components/common/detail-field";
import { AccountStatusBadge, RoleBadge } from "@/components/common/status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatDate, getInitials } from "@/lib/utils";
import type { User } from "@/types/user";

interface UserDetailDialogProps {
  user: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserDetailDialog({ user, open, onOpenChange }: UserDetailDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>User details</DialogTitle>
          <DialogDescription>Account information and contact details.</DialogDescription>
        </DialogHeader>

        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">{user.name}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <RoleBadge role={user.role} />
              <AccountStatusBadge isActive={user.isActive} />
            </div>

            <Separator />

            <DetailGrid>
              <DetailField label="Phone">{user.phone || "—"}</DetailField>
              {user.businessName ? (
                <DetailField label="Business">{user.businessName}</DetailField>
              ) : null}
              <DetailField label="Account ID">{user._id}</DetailField>
              <DetailField label="Joined">{formatDate(user.createdAt)}</DetailField>
              <DetailField label="Last updated">{formatDate(user.updatedAt)}</DetailField>
            </DetailGrid>

            {user.address ? (
              <>
                <Separator />
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">Address</p>
                  <p>{user.address.street}</p>
                  <p>
                    {user.address.city}
                    {user.address.state ? `, ${user.address.state}` : ""}{" "}
                    {user.address.postalCode ?? ""}
                  </p>
                  <p>{user.address.country}</p>
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
