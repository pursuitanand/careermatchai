import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateScheduledInterviewInput, ScheduledInterview } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

export function useScheduledInterviews() {
  return useQuery({
    queryKey: ["scheduled-interviews"],
    queryFn: () =>
      apiClient
        .get<{ scheduledInterviews: ScheduledInterview[] }>("/scheduled-interviews")
        .then((r) => r.scheduledInterviews),
  });
}

export function useCreateScheduledInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateScheduledInterviewInput) =>
      apiClient
        .post<{ scheduledInterview: ScheduledInterview }>("/scheduled-interviews", input)
        .then((r) => r.scheduledInterview),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["scheduled-interviews"] }),
  });
}

export function useDeleteScheduledInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(`/scheduled-interviews/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["scheduled-interviews"] }),
  });
}

export async function downloadScheduledInterviewIcs(id: string, fileNameHint: string): Promise<void> {
  const blob = await apiClient.getBlob(`/scheduled-interviews/${id}/calendar.ics`);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileNameHint}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
