import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const githubAnalysisOutputSchema = z.object({
  strengths: z.array(z.string()),
  suggestedSkillsToHighlight: z.array(z.string()),
  notableProjectsSummary: z.string(),
});
export type GithubAnalysisOutput = z.infer<typeof githubAnalysisOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `You are a technical recruiter reviewing a candidate's public GitHub activity to
help them present their engineering skills. Given the summary below, identify
concrete strengths a hiring manager would notice, skills the candidate should
highlight on their resume based on this activity, and a short summary of their
most notable projects.

GitHub username: {username}
Total public (non-fork) repos: {repoCount}
Language usage (repo count per language): {languageBreakdown}
Top repos (by stars):
{topRepos}`
);

export async function runGithubAnalysisChain(input: {
  username: string;
  repoCount: number;
  languageBreakdown: string;
  topRepos: string;
}): Promise<GithubAnalysisOutput> {
  const model = getChatModel(0.4).withStructuredOutput(githubAnalysisOutputSchema);
  const formatted = await prompt.format(input);
  return model.invoke(formatted);
}
