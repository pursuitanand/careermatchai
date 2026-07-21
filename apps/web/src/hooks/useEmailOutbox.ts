import { useQuery } from "@tanstack/react-query";
import type { EmailRecord } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

export function useEmailOutbox() {
  return useQuery({
    queryKey: ["email-outbox"],
    queryFn: () => apiClient.get<{ emails: EmailRecord[] }>("/email-outbox").then((r) => r.emails),
    refetchInterval: 5000,
  });
}
