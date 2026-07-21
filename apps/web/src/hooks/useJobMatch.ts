import { useMutation } from "@tanstack/react-query";
import type { JobDescription } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

export function useJobMatch() {
  return useMutation({
    mutationFn: (input: { resumeId: string; jobDescriptionId: string }) =>
      apiClient.post<{ jobDescription: JobDescription }>("/job-match", input).then((r) => r.jobDescription),
  });
}
