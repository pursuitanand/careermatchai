import { useMutation } from "@tanstack/react-query";
import type { SkillGapInput } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

interface SkillGapResult {
  missingSkills: string[];
  prioritized: Array<{
    skill: string;
    priority: "high" | "medium" | "low";
    learningResources: Array<{ title: string; url: string; provider: string }>;
  }>;
}

export function useSkillGap() {
  return useMutation({
    mutationFn: (input: SkillGapInput) => apiClient.post<SkillGapResult>("/skill-gap", input),
  });
}
