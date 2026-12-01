import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import type { ChangePasswordInput } from "@/types/auth";
import type { UpdateProfileInput } from "@/types/user";

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => authService.updateProfile(input),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => authService.changePassword(input),
  });
}
