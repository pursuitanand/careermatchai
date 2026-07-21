import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const coverLetterOutputSchema = z.object({
  coverLetter: z.string(),
});
export type CoverLetterOutput = z.infer<typeof coverLetterOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `Write a {tone} cover letter for the candidate applying to {company} for the
{title} role. Use specifics from the resume and job description so the letter
feels personalized and company-specific, not generic. Keep it under 400 words.

Resume:
"""
{resumeText}
"""

Job Description:
"""
{jobDescriptionText}
"""`
);

export async function runCoverLetterChain(input: {
  resumeText: string;
  jobDescriptionText: string;
  title: string;
  company: string;
  tone: string;
}): Promise<CoverLetterOutput> {
  const model = getChatModel(0.6).withStructuredOutput(coverLetterOutputSchema);
  const formatted = await prompt.format(input);
  return model.invoke(formatted);
}
