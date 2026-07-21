import { z } from "zod";

export const githubAnalysisSchema = z.object({
  username: z.string().min(1, "GitHub username is required"),
});
export type GithubAnalysisInput = z.infer<typeof githubAnalysisSchema>;
