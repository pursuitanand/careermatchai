import type { GitHubAnalysisResult, GitHubProfileData } from "@careermatchai/shared";
import { env } from "../env.js";
import { fetchPublicRepos } from "../lib/githubClient.js";
import { runGithubAnalysisChain } from "../lib/langchain/chains/githubAnalysisChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";

export async function analyzeGitHubProfile(
  username: string
): Promise<{ profile: GitHubProfileData; analysis: GitHubAnalysisResult }> {
  const profile = await fetchPublicRepos(username);

  const languageBreakdown = Object.entries(profile.languageBreakdown)
    .map(([lang, count]) => `${lang}: ${count}`)
    .join(", ");
  const topRepos = profile.topRepos
    .map((r) => `- ${r.name} (${r.stars}★, ${r.language ?? "unknown language"}): ${r.description ?? "no description"}`)
    .join("\n");

  const output = env.MOCK_AI
    ? mockFixtures.githubAnalysis(username)
    : await runGithubAnalysisChain({
        username,
        repoCount: profile.repoCount,
        languageBreakdown: languageBreakdown || "none detected",
        topRepos: topRepos || "none",
      });

  return { profile, analysis: { ...output, generatedAt: new Date().toISOString() } };
}
