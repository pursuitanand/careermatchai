import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";

interface AtsResult {
  atsScore: number;
  keywordIssues: string[];
  formattingIssues: string[];
  sectionIssues: string[];
  experienceIssues: string[];
  quantifiedAchievementIssues: string[];
  actionableImprovements: string[];
}

export function useAtsCheck() {
  return useMutation({
    mutationFn: (resumeId: string) => apiClient.post<AtsResult>("/ats-check", { resumeId }),
  });
}
