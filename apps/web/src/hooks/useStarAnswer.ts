import { useMutation } from "@tanstack/react-query";
import type { StarAnswerInput } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

interface StarAnswerResult {
  situation: string;
  task: string;
  action: string;
  result: string;
  improvementSuggestions: string[];
}

export function useGenerateStarAnswer() {
  return useMutation({
    mutationFn: (input: StarAnswerInput) => apiClient.post<StarAnswerResult>("/star-answer", input),
  });
}
