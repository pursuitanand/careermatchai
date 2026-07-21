import { useMutation } from "@tanstack/react-query";
import type { GenerateCoverLetterInput } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

export function useGenerateCoverLetter() {
  return useMutation({
    mutationFn: (input: GenerateCoverLetterInput) =>
      apiClient.post<{ coverLetter: string }>("/cover-letter", input).then((r) => r.coverLetter),
  });
}
