import { z } from "zod";

export const generateInterviewSchema = z.object({
  resumeId: z.string().min(1, "Select a resume"),
  jobDescriptionId: z.string().min(1, "Select a job description"),
  types: z
    .array(z.enum(["technical", "behavioral", "manager", "system-design", "coding"]))
    .min(1, "Choose at least one question type"),
});
export type GenerateInterviewInput = z.infer<typeof generateInterviewSchema>;

export const submitAnswerSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  answer: z.string().min(1, "Answer cannot be empty"),
});
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
