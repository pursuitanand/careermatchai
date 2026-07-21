import { useMutation } from "@tanstack/react-query";
import type { GitHubAnalysisResult, GitHubProfileData, GithubAnalysisInput } from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

interface GitHubAnalyzeResponse {
  profile: GitHubProfileData;
  analysis: GitHubAnalysisResult;
}

export function useGitHubAnalysis() {
  return useMutation({
    mutationFn: (input: GithubAnalysisInput) => apiClient.post<GitHubAnalyzeResponse>("/github/analyze", input),
  });
}
