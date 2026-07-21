import type { CreateScheduledInterviewInput, ScheduledInterview } from "@careermatchai/shared";
import { v4 as uuid } from "uuid";
import { buildIcsEvent } from "../lib/ics.js";
import { scheduledInterviewRepository } from "../repositories/index.js";
import { scheduleEmailReminder } from "./reminderService.js";
import { NotFoundError } from "./resumeService.js";

export async function createScheduledInterview(
  userId: string,
  input: CreateScheduledInterviewInput
): Promise<ScheduledInterview> {
  const now = new Date().toISOString();
  const scheduled = await scheduledInterviewRepository.create({
    id: uuid(),
    userId,
    title: input.title,
    company: input.company,
    jobDescriptionId: input.jobDescriptionId ?? null,
    scheduledAt: input.scheduledAt,
    reminderMinutesBefore: input.reminderMinutesBefore ?? null,
    notes: input.notes ?? null,
    createdAt: now,
    updatedAt: now,
  });

  if (input.reminderMinutesBefore) {
    const remindAt = new Date(
      new Date(input.scheduledAt).getTime() - input.reminderMinutesBefore * 60_000
    ).toISOString();
    await scheduleEmailReminder({
      userId,
      subject: `Reminder: interview with ${input.company} coming up`,
      body: `Your interview "${input.title}" with ${input.company} is scheduled for ${new Date(input.scheduledAt).toLocaleString()}.`,
      remindAt,
    });
  }

  return scheduled;
}

export async function listScheduledInterviews(userId: string): Promise<ScheduledInterview[]> {
  const items = await scheduledInterviewRepository.list({ userId } as never);
  return items.sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
}

export async function getScheduledInterview(id: string): Promise<ScheduledInterview> {
  const item = await scheduledInterviewRepository.findById(id);
  if (!item) throw new NotFoundError("Scheduled interview not found");
  return item;
}

export async function deleteScheduledInterview(id: string): Promise<void> {
  const deleted = await scheduledInterviewRepository.delete(id);
  if (!deleted) throw new NotFoundError("Scheduled interview not found");
}

export async function getIcsContent(id: string): Promise<string> {
  const item = await getScheduledInterview(id);
  return buildIcsEvent({
    uid: item.id,
    title: `Interview: ${item.title} @ ${item.company}`,
    description: item.notes ?? `Interview with ${item.company} scheduled via CareerMatchAI.`,
    start: new Date(item.scheduledAt),
    durationMinutes: 60,
  });
}
