import { z } from "zod";

export const createScheduledInterviewSchema = z.object({
  title: z.string().min(1, "Title is required"),
  company: z.string().min(1, "Company is required"),
  jobDescriptionId: z.string().min(1).optional(),
  scheduledAt: z.string().datetime({ message: "scheduledAt must be an ISO datetime" }),
  reminderMinutesBefore: z.number().int().positive().optional(),
  notes: z.string().optional(),
});
export type CreateScheduledInterviewInput = z.infer<typeof createScheduledInterviewSchema>;
