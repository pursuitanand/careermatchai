import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const resumeAnalysisOutputSchema = z.object({
  overallScore: z.number().min(0).max(100),
  atsScore: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  suggestions: z.array(z.string()),
  formattingIssues: z.array(z.string()),
});
export type ResumeAnalysisOutput = z.infer<typeof resumeAnalysisOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `You are an expert resume reviewer and ATS (Applicant Tracking System) specialist.
Analyze the resume text below and return a structured evaluation.

Resume:
"""
{resumeText}
"""

Score the resume out of 100 overall, and separately estimate its ATS compatibility
score out of 100. List concrete strengths, weaknesses, actionable suggestions, and
any formatting issues that could hurt ATS parsing.`
);

export async function runResumeAnalysisChain(resumeText: string): Promise<ResumeAnalysisOutput> {
  const model = getChatModel(0.3).withStructuredOutput(resumeAnalysisOutputSchema);
  const formatted = await prompt.format({ resumeText });
  return model.invoke(formatted);
}
