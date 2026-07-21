export interface ScheduledInterview {
  id: string;
  userId: string;
  title: string;
  company: string;
  jobDescriptionId: string | null;
  scheduledAt: string;
  reminderMinutesBefore: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
