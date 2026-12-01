import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/common/form-field";
import { Spinner } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/auth-context";
import {
  profileSchema,
  type ProfileValues,
} from "@/features/auth/schemas";
import { useUpdateProfile } from "@/hooks/use-profile";
import { getErrorMessage } from "@/lib/utils";

function ProfileForm() {
  const { user, updateUser } = useAuth();
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "" },
  });

  useEffect(() => {
    reset({ name: user?.name ?? "", phone: user?.phone ?? "" });
  }, [user?.name, user?.phone, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const updated = await updateProfile.mutateAsync({
        name: values.name,
        phone: values.phone?.trim() || undefined,
      });
      updateUser(updated);
      toast.success("Profile updated");
      reset({ name: updated.name, phone: updated.phone ?? "" });
    } catch (updateError) {
      toast.error(getErrorMessage(updateError, "Unable to update profile."));
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal information</CardTitle>
        <CardDescription>Update how your details appear on orders.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" htmlFor="profile-name" error={errors.name?.message} required>
              <Input
                id="profile-name"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
            </FormField>
            <FormField label="Phone" htmlFor="profile-phone" error={errors.phone?.message}>
              <Input
                id="profile-phone"
                inputMode="tel"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
            </FormField>
            <FormField
              label="Email"
              htmlFor="profile-email"
              description="Contact support to change your email address."
              className="sm:col-span-2"
            >
              <Input id="profile-email" value={user?.email ?? ""} readOnly disabled />
            </FormField>
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? <Spinner /> : null}
              Save changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function CustomerProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your personal details."
      />
      <ProfileForm />
    </div>
  );
}
