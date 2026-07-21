import type { GitHubProfileData, GitHubRepoSummary } from "@careermatchai/shared";
import { env } from "../env.js";
import { NotFoundError } from "../services/resumeService.js";

interface GitHubApiRepo {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  topics?: string[];
  updated_at: string;
  fork: boolean;
}

export async function fetchPublicRepos(username: string): Promise<GitHubProfileData> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (env.GITHUB_TOKEN) headers.Authorization = `token ${env.GITHUB_TOKEN}`;

  const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, {
    headers,
  });

  if (res.status === 404) {
    throw new NotFoundError(`GitHub user "${username}" not found`);
  }
  if (!res.ok) {
    throw new Error(`GitHub API request failed with status ${res.status}`);
  }

  const repos = (await res.json()) as GitHubApiRepo[];
  const ownRepos = repos.filter((r) => !r.fork);

  const languageBreakdown: Record<string, number> = {};
  for (const repo of ownRepos) {
    if (!repo.language) continue;
    languageBreakdown[repo.language] = (languageBreakdown[repo.language] ?? 0) + 1;
  }

  const topRepos: GitHubRepoSummary[] = [...ownRepos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 10)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      topics: repo.topics ?? [],
      updatedAt: repo.updated_at,
    }));

  return {
    username,
    repoCount: ownRepos.length,
    languageBreakdown,
    topRepos,
  };
}
