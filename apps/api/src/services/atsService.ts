import { env } from "../env.js";
import { runAtsOptimizerChain } from "../lib/langchain/chains/atsOptimizerChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";
import type { AtsOptimizerOutput } from "../lib/langchain/chains/atsOptimizerChain.js";
import { getResume } from "./resumeService.js";

export async function analyzeAtsCompatibility(resumeId: string): Promise<AtsOptimizerOutput> {
  const resume = await getResume(resumeId);

  if (env.MOCK_AI) {
    return mockFixtures.atsOptimizer();
  }
  return runAtsOptimizerChain(resume.rawText);
}
