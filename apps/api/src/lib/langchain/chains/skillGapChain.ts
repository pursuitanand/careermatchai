import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const skillGapOutputSchema = z.object({
  missingSkills: z.array(z.string()),
  prioritized: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["high", "medium", "low"]),
      learningResources: z.array(
        z.object({
          title: z.string(),
          url: z.string(),
          provider: z.string(),
        })
      ),
    })
  ),
});
export type SkillGapOutput = z.infer<typeof skillGapOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `Identify the skill gap between the candidate's resume and the job
description. For each missing skill, assign a priority (high/medium/low)
based on how central it is to the role, and suggest 1-2 real, well-known
learning resources (courses, docs, books) for closing that gap.

Resume:
"""
{resumeText}
"""

Job Description:
"""
{jobDescriptionText}
"""`
);

export async function runSkillGapChain(input: {
  resumeText: string;
  jobDescriptionText: string;
}): Promise<SkillGapOutput> {
  const model = getChatModel(0.4).withStructuredOutput(skillGapOutputSchema);
  const formatted = await prompt.format(input);
  return model.invoke(formatted);
}
