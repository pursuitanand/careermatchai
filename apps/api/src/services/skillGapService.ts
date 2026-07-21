import type { SkillGapInput } from "@careermatchai/shared";
import { env } from "../env.js";
import { runSkillGapChain } from "../lib/langchain/chains/skillGapChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";
import type { SkillGapOutput } from "../lib/langchain/chains/skillGapChain.js";
import { getJobDescription } from "./jobMatchService.js";
import { getResume } from "./resumeService.js";

export async function analyzeSkillGap(input: SkillGapInput): Promise<SkillGapOutput> {
  const resume = await getResume(input.resumeId);
  const jobDescription = await getJobDescription(input.jobDescriptionId);

  if (env.MOCK_AI) {
    return mockFixtures.skillGap();
  }
  return runSkillGapChain({ resumeText: resume.rawText, jobDescriptionText: jobDescription.rawText });
}
