import { createJobQueue } from "../lib/queue.js";
import { sendEmail } from "../lib/email.js";
import { getPublicUserById } from "./authService.js";

interface ReminderJobData extends Record<string, unknown> {
  userId: string;
  subject: string;
  body: string;
}

const reminderQueue = createJobQueue<ReminderJobData>("interview-reminders", async (data) => {
  const user = await getPublicUserById(data.userId);
  if (!user) return;
  await sendEmail({ userId: data.userId, to: user.email, subject: data.subject, text: data.body });
});

/**
 * Without REDIS_URL configured, delayed reminders live only as an in-memory
 * setTimeout in this process — a dev-server restart loses any pending ones.
 * Set REDIS_URL to persist reminders across restarts via BullMQ.
 */
export async function scheduleEmailReminder(input: {
  userId: string;
  subject: string;
  body: string;
  remindAt: string;
}): Promise<void> {
  const delayMs = Math.max(0, new Date(input.remindAt).getTime() - Date.now());
  await reminderQueue.enqueue(
    { userId: input.userId, subject: input.subject, body: input.body },
    { delayMs }
  );
}
