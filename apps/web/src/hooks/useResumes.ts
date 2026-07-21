import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Resume, ResumeSource } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

export function useResumes() {
  return useQuery({
    queryKey: ["resumes"],
    queryFn: () => apiClient.get<{ resumes: Resume[] }>("/resumes").then((r) => r.resumes),
  });
}

export function useResume(id: string | undefined) {
  return useQuery({
    queryKey: ["resumes", id],
    queryFn: () => apiClient.get<{ resume: Resume }>(`/resumes/${id}`).then((r) => r.resume),
    enabled: Boolean(id),
  });
}

export function useUploadResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, source }: { file: File; source?: ResumeSource }) => {
      const formData = new FormData();
      formData.append("file", file);
      const query = source ? `?source=${source}` : "";
      return apiClient.post<{ resume: Resume }>(`/resumes${query}`, formData).then((r) => r.resume);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resumes"] }),
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resumeId: string) => apiClient.delete<void>(`/resumes/${resumeId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["resumes"] }),
  });
}

export function useAnalyzeResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resumeId: string) =>
      apiClient.post<{ resume: Resume }>(`/resumes/${resumeId}/analysis`).then((r) => r.resume),
    onSuccess: (resume) => {
      queryClient.setQueryData(["resumes", resume.id], resume);
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
    },
  });
}
