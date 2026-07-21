export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  topics: string[];
  updatedAt: string;
}

export interface GitHubProfileData {
  username: string;
  repoCount: number;
  languageBreakdown: Record<string, number>;
  topRepos: GitHubRepoSummary[];
}

export interface GitHubAnalysisResult {
  strengths: string[];
  suggestedSkillsToHighlight: string[];
  notableProjectsSummary: string;
  generatedAt: string;
}
