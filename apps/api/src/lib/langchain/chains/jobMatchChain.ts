import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const jobMatchOutputSchema = z.object({
  matchPercent: z.number().min(0).max(100),
  missingSkills: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  suggestedResumeChanges: z.array(z.string()),
});
export type JobMatchOutput = z.infer<typeof jobMatchOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `Compare the candidate's resume against the job description and evaluate fit.

Resume:
"""
{resumeText}
"""

Job Description:
"""
{jobDescriptionText}
"""

Return an overall match percentage (0-100), skills present in the job description
but missing from the resume, important keywords missing from the resume, and
concrete changes the candidate should make to their resume to better match this role.`
);

export async function runJobMatchChain(
  resumeText: string,
  jobDescriptionText: string
): Promise<JobMatchOutput> {
  const model = getChatModel(0.3).withStructuredOutput(jobMatchOutputSchema);
  const formatted = await prompt.format({ resumeText, jobDescriptionText });
  return model.invoke(formatted);
}
