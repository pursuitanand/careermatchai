import { z } from "zod";

export const starAnswerSchema = z.object({
  situation: z.string().min(10, "Describe the situation"),
  role: z.string().min(1, "Your role is required").optional(),
});
export type StarAnswerInput = z.infer<typeof starAnswerSchema>;
