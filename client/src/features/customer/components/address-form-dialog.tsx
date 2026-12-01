import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/common/form-field";
import { Spinner } from "@/components/common/loading";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateAddress, useUpdateAddress } from "@/hooks/use-addresses";
import { getErrorMessage } from "@/lib/utils";
import type { Address, AddressInput } from "@/types/address";
import { addressSchema, type AddressValues } from "@/features/auth/schemas";

interface AddressFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  address?: Address | null;
  onSaved?: (address: Address) => void;
}

const EMPTY_VALUES: AddressValues = {
  label: "",
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  isDefault: false,
};

export function AddressFormDialog({
  open,
  onOpenChange,
  address,
  onSaved,
}: AddressFormDialogProps) {
  const isEditing = Boolean(address?._id);
  const [isDefault, setIsDefault] = useState(false);

  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const isPending = createAddress.isPending || updateAddress.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (!open) return;
    if (address) {
      reset({
        label: address.label ?? "",
        fullName: address.fullName,
        phone: address.phone,
        street: address.street,
        city: address.city,
        state: address.state ?? "",
        postalCode: address.postalCode ?? "",
        country: address.country,
        isDefault: address.isDefault ?? false,
      });
      setIsDefault(address.isDefault ?? false);
    } else {
      reset(EMPTY_VALUES);
      setIsDefault(false);
    }
  }, [open, address, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const input: AddressInput = {
      label: values.label?.trim() || undefined,
      fullName: values.fullName,
      phone: values.phone,
      street: values.street,
      city: values.city,
      state: values.state?.trim() || undefined,
      postalCode: values.postalCode?.trim() || undefined,
      country: values.country,
      isDefault,
    };

    try {
      const saved =
        isEditing && address?._id
          ? await updateAddress.mutateAsync({ id: address._id, input })
          : await createAddress.mutateAsync(input);
      toast.success(isEditing ? "Address updated" : "Address added");
      onSaved?.(saved);
      onOpenChange(false);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError, "Unable to save address."));
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit address" : "Add address"}</DialogTitle>
          <DialogDescription>
            Delivery details used when placing your orders.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" htmlFor="address-fullName" error={errors.fullName?.message} required>
              <Input
                id="address-fullName"
                aria-invalid={Boolean(errors.fullName)}
                {...register("fullName")}
              />
            </FormField>
            <FormField label="Phone" htmlFor="address-phone" error={errors.phone?.message} required>
              <Input
                id="address-phone"
                inputMode="tel"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
            </FormField>
            <FormField
              label="Street address"
              htmlFor="address-street"
              error={errors.street?.message}
              className="sm:col-span-2"
              required
            >
              <Input
                id="address-street"
                aria-invalid={Boolean(errors.street)}
                {...register("street")}
              />
            </FormField>
            <FormField label="City" htmlFor="address-city" error={errors.city?.message} required>
              <Input
                id="address-city"
                aria-invalid={Boolean(errors.city)}
                {...register("city")}
              />
            </FormField>
            <FormField label="State / region" htmlFor="address-state" error={errors.state?.message}>
              <Input id="address-state" {...register("state")} />
            </FormField>
            <FormField
              label="Postal code"
              htmlFor="address-postalCode"
              error={errors.postalCode?.message}
            >
              <Input id="address-postalCode" {...register("postalCode")} />
            </FormField>
            <FormField
              label="Country"
              htmlFor="address-country"
              error={errors.country?.message}
              required
            >
              <Input
                id="address-country"
                aria-invalid={Boolean(errors.country)}
                {...register("country")}
              />
            </FormField>
            <FormField label="Label" htmlFor="address-label" error={errors.label?.message}>
              <Input id="address-label" placeholder="Home, Office…" {...register("label")} />
            </FormField>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="address-default"
              checked={isDefault}
              onCheckedChange={(checked) => setIsDefault(checked === true)}
            />
            <Label htmlFor="address-default" className="text-sm font-normal">
              Set as default address
            </Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? <Spinner /> : null}
              {isEditing ? "Save address" : "Add address"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
