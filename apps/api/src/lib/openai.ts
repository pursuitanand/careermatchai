import { ChatOpenAI } from "@langchain/openai";
import { env } from "../env.js";

/**
 * Shared chat model instance for LangChain chains. Model name is
 * configurable via OPENAI_MODEL so it can be bumped to a newer model
 * without code changes. Only constructed when actually invoked (chains
 * are only called when MOCK_AI=false), so a missing API key never breaks
 * local dev.
 */
export function getChatModel(temperature = 0.4): ChatOpenAI {
  return new ChatOpenAI({
    apiKey: env.OPENAI_API_KEY,
    model: env.OPENAI_MODEL,
    temperature,
  });
}
