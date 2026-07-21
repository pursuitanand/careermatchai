import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const atsOptimizerOutputSchema = z.object({
  atsScore: z.number().min(0).max(100),
  keywordIssues: z.array(z.string()),
  formattingIssues: z.array(z.string()),
  sectionIssues: z.array(z.string()),
  experienceIssues: z.array(z.string()),
  quantifiedAchievementIssues: z.array(z.string()),
  actionableImprovements: z.array(z.string()),
});
export type AtsOptimizerOutput = z.infer<typeof atsOptimizerOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `Audit this resume for ATS (Applicant Tracking System) compatibility.
Check: keyword coverage, formatting (tables/columns/graphics that break
parsers), presence/naming of standard sections, how experience is described,
and whether achievements are quantified. Return an ATS score out of 100 and
concrete, actionable improvements.

Resume:
"""
{resumeText}
"""`
);

export async function runAtsOptimizerChain(resumeText: string): Promise<AtsOptimizerOutput> {
  const model = getChatModel(0.3).withStructuredOutput(atsOptimizerOutputSchema);
  const formatted = await prompt.format({ resumeText });
  return model.invoke(formatted);
}
