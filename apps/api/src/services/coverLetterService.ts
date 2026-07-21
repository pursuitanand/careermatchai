import type { GenerateCoverLetterInput } from "@careermatchai/shared";
import { env } from "../env.js";
import { runCoverLetterChain } from "../lib/langchain/chains/coverLetterChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";
import { getJobDescription } from "./jobMatchService.js";
import { getResume } from "./resumeService.js";

export async function generateCoverLetter(input: GenerateCoverLetterInput): Promise<{ coverLetter: string }> {
  const resume = await getResume(input.resumeId);
  const jobDescription = await getJobDescription(input.jobDescriptionId);

  if (env.MOCK_AI) {
    return mockFixtures.coverLetter(jobDescription.company, jobDescription.title);
  }

  return runCoverLetterChain({
    resumeText: resume.rawText,
    jobDescriptionText: jobDescription.rawText,
    title: jobDescription.title,
    company: jobDescription.company,
    tone: input.tone,
  });
}
