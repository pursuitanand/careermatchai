import { z } from "zod";

export const skillGapSchema = z.object({
  resumeId: z.string().min(1, "Select a resume"),
  jobDescriptionId: z.string().min(1, "Select a job description"),
});
export type SkillGapInput = z.infer<typeof skillGapSchema>;
