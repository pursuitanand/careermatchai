import type { StarAnswerInput } from "@careermatchai/shared";
import { env } from "../env.js";
import { runStarAnswerChain } from "../lib/langchain/chains/starAnswerChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";
import type { StarAnswerOutput } from "../lib/langchain/chains/starAnswerChain.js";

export async function generateStarAnswer(input: StarAnswerInput): Promise<StarAnswerOutput> {
  if (env.MOCK_AI) {
    return mockFixtures.starAnswer(input.situation);
  }
  return runStarAnswerChain(input);
}
