import { PromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { getChatModel } from "../../openai.js";

export const interviewGeneratorOutputSchema = z.object({
  questions: z.array(
    z.object({
      type: z.enum(["technical", "behavioral", "manager", "system-design", "coding"]),
      prompt: z.string(),
    })
  ),
});
export type InterviewGeneratorOutput = z.infer<typeof interviewGeneratorOutputSchema>;

const prompt = PromptTemplate.fromTemplate(
  `Generate interview questions for a candidate based on their resume and the
target job description. Only generate questions of these types: {types}.
Aim for 2-3 questions per requested type, tailored to the candidate's
background and the role's requirements.

Resume:
"""
{resumeText}
"""

Job Description:
"""
{jobDescriptionText}
"""`
);

export async function runInterviewGeneratorChain(input: {
  resumeText: string;
  jobDescriptionText: string;
  types: string[];
}): Promise<InterviewGeneratorOutput> {
  const model = getChatModel(0.5).withStructuredOutput(interviewGeneratorOutputSchema);
  const formatted = await prompt.format({ ...input, types: input.types.join(", ") });
  return model.invoke(formatted);
}
