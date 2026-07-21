"use client";

import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api-client";
import { useJobDescriptions } from "@/hooks/useJobDescriptions";
import {
  downloadScheduledInterviewIcs,
  useCreateScheduledInterview,
  useDeleteScheduledInterview,
  useScheduledInterviews,
} from "@/hooks/useScheduledInterviews";
import { useEmailOutbox } from "@/hooks/useEmailOutbox";

const REMINDER_OPTIONS = [
  { label: "No reminder", value: "" },
  { label: "15 minutes before", value: "15" },
  { label: "1 hour before", value: "60" },
  { label: "1 day before", value: "1440" },
];

export default function SchedulePage() {
  const { data: jobDescriptions } = useJobDescriptions();
  const { data: scheduledInterviews, isLoading } = useScheduledInterviews();
  const create = useCreateScheduledInterview();
  const remove = useDeleteScheduledInterview();
  const { data: emails } = useEmailOutbox();

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescriptionId, setJobDescriptionId] = useState("");
  const [scheduledAtLocal, setScheduledAtLocal] = useState("");
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState("");
  const [notes, setNotes] = useState("");

  const onSubmit = () => {
    if (!title.trim() || !company.trim() || !scheduledAtLocal) return;
    create.mutate(
      {
        title,
        company,
        jobDescriptionId: jobDescriptionId || undefined,
        scheduledAt: new Date(scheduledAtLocal).toISOString(),
        reminderMinutesBefore: reminderMinutesBefore ? Number(reminderMinutesBefore) : undefined,
        notes: notes || undefined,
      },
      {
        onSuccess: () => {
          setTitle("");
          setCompany("");
          setJobDescriptionId("");
          setScheduledAtLocal("");
          setReminderMinutesBefore("");
          setNotes("");
        },
      }
    );
  };

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Interview Schedule</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Schedule an interview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="Onsite interview" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company">Company</Label>
              <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scheduledAt">Date & time</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                value={scheduledAtLocal}
                onChange={(e) => setScheduledAtLocal(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Linked job description (optional)</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={jobDescriptionId}
                onChange={(e) => setJobDescriptionId(e.target.value)}
              >
                <option value="">None</option>
                {jobDescriptions?.map((jd) => (
                  <option key={jd.id} value={jd.id}>
                    {jd.title} @ {jd.company}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Email reminder</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={reminderMinutesBefore}
                onChange={(e) => setReminderMinutesBefore(e.target.value)}
              >
                {REMINDER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            {create.isError && (
              <p className="text-sm text-destructive">
                {create.error instanceof ApiError ? create.error.message : "Something went wrong"}
              </p>
            )}
            <Button disabled={!title.trim() || !company.trim() || !scheduledAtLocal || create.isPending} onClick={onSubmit}>
              {create.isPending ? "Scheduling..." : "Schedule interview"}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Upcoming interviews</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
              {scheduledInterviews?.length === 0 && (
                <p className="text-sm text-muted-foreground">Nothing scheduled yet.</p>
              )}
              {scheduledInterviews?.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 rounded-md border p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.title} @ {item.company}
                    </p>
                    <p className="text-sm text-muted-foreground">{new Date(item.scheduledAt).toLocaleString()}</p>
                    {item.reminderMinutesBefore && (
                      <p className="text-xs text-muted-foreground">
                        Reminder {item.reminderMinutesBefore} min before
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => downloadScheduledInterviewIcs(item.id, `${item.company}-interview`)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      disabled={remove.isPending}
                      onClick={() => {
                        if (confirm(`Cancel "${item.title}"?`)) remove.mutate(item.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Email outbox</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground">
                With MOCK_EMAIL=true (default), reminders land here instead of being sent for real.
              </p>
              {emails?.length === 0 && <p className="text-sm text-muted-foreground">No reminders sent yet.</p>}
              {emails?.map((email) => (
                <div key={email.id} className="rounded-md border p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{email.subject}</span>
                    <span className="text-xs text-muted-foreground">{new Date(email.sentAt).toLocaleString()}</span>
                  </div>
                  <p className="mt-1 text-muted-foreground">{email.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
