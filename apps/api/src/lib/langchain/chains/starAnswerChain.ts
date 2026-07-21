import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const starAnswerOutputSchema = z.object({
  situation: z.string(),
  task: z.string(),
  action: z.string(),
  result: z.string(),
  improvementSuggestions: z.array(z.string()),
});
export type StarAnswerOutput = z.infer<typeof starAnswerOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `Turn the candidate's rough description of a work situation into a polished
STAR (Situation, Task, Action, Result) interview answer. Keep their real
details, but tighten the language and make the impact concrete/quantified
where possible. Also list a few ways they could improve the answer further.

Role (if given): {role}

Situation description:
"""
{situation}
"""`
);

export async function runStarAnswerChain(input: {
  situation: string;
  role?: string;
}): Promise<StarAnswerOutput> {
  const model = getChatModel(0.5).withStructuredOutput(starAnswerOutputSchema);
  const formatted = await prompt.format({ situation: input.situation, role: input.role ?? "Not specified" });
  return model.invoke(formatted);
}
