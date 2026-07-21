import { z } from "zod";

export const generateCoverLetterSchema = z.object({
  resumeId: z.string().min(1, "Select a resume"),
  jobDescriptionId: z.string().min(1, "Select a job description"),
  tone: z.enum(["professional", "friendly", "confident"]).default("professional"),
});
export type GenerateCoverLetterInput = z.infer<typeof generateCoverLetterSchema>;
