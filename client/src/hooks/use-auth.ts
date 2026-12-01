import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";

export function useForgotPassword() {
  return useMutation({
    mutationFn: authService.forgotPassword,
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: authService.resetPassword,
  });
}
