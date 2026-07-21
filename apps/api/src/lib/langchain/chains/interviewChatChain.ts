import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const interviewChatOutputSchema = z.object({
  score: z.number().min(0).max(10),
  feedback: z.string(),
  nextQuestionPrompt: z.string().nullable(),
});
export type InterviewChatOutput = z.infer<typeof interviewChatOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `You are conducting a mock interview. The candidate was asked:
"{question}"

They answered:
"""
{answer}
"""

Score the answer from 0-10, give specific, constructive feedback, then propose
the next logical follow-up question to continue the interview (or null if this
was the final question in the session).`
);

export async function runInterviewChatChain(input: {
  question: string;
  answer: string;
}): Promise<InterviewChatOutput> {
  const model = getChatModel(0.4).withStructuredOutput(interviewChatOutputSchema);
  const formatted = await prompt.format(input);
  return model.invoke(formatted);
}
