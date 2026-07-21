import { useMutation } from "@tanstack/react-query";
import type { LoginInput, PublicUser, RegisterInput } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/store/authStore";

interface AuthResponse {
  token: string;
  user: PublicUser;
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: RegisterInput) => apiClient.post<AuthResponse>("/auth/register", input),
    onSuccess: (data) => setSession(data.token, data.user),
  });
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: (input: LoginInput) => apiClient.post<AuthResponse>("/auth/login", input),
    onSuccess: (data) => setSession(data.token, data.user),
  });
}
