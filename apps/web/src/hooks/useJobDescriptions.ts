import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateJobDescriptionInput, JobDescription } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

export function useJobDescriptions() {
  return useQuery({
    queryKey: ["job-descriptions"],
    queryFn: () =>
      apiClient.get<{ jobDescriptions: JobDescription[] }>("/job-descriptions").then((r) => r.jobDescriptions),
  });
}

export function useCreateJobDescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateJobDescriptionInput) =>
      apiClient.post<{ jobDescription: JobDescription }>("/job-descriptions", input).then((r) => r.jobDescription),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["job-descriptions"] }),
  });
}

export function useDeleteJobDescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete<void>(`/job-descriptions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["job-descriptions"] }),
  });
}
