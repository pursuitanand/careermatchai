import { z } from "zod";

export const createJobDescriptionSchema = z.object({
  title: z.string().min(2, "Title is required"),
  company: z.string().min(1, "Company is required"),
  rawText: z.string().min(20, "Paste the full job description"),
});
export type CreateJobDescriptionInput = z.infer<typeof createJobDescriptionSchema>;
