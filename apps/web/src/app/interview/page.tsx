"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { InterviewQuestionType } from "@careermatchai/shared";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useResumes } from "@/hooks/useResumes";
import { useJobDescriptions } from "@/hooks/useJobDescriptions";
import { useGenerateInterviewSession, useInterviewSessions } from "@/hooks/useInterview";

const TYPES: InterviewQuestionType[] = ["technical", "behavioral", "manager", "system-design", "coding"];

export default function InterviewPage() {
  const router = useRouter();
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();
  const { data: sessions } = useInterviewSessions();
  const generateSession = useGenerateInterviewSession();

  const [resumeId, setResumeId] = useState("");
  const [jobDescriptionId, setJobDescriptionId] = useState("");
  const [types, setTypes] = useState<InterviewQuestionType[]>(["behavioral"]);

  const toggleType = (type: InterviewQuestionType) => {
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  };

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Interview Prep</h1>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Generate a practice session</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Resume</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={resumeId}
              onChange={(e) => setResumeId(e.target.value)}
            >
              <option value="">Select a resume</option>
              {resumes?.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.fileName}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Job description</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={jobDescriptionId}
              onChange={(e) => setJobDescriptionId(e.target.value)}
            >
              <option value="">Select a job description</option>
              {jobDescriptions?.map((jd) => (
                <option key={jd.id} value={jd.id}>
                  {jd.title} @ {jd.company}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Question types</Label>
            <div className="flex flex-wrap gap-3">
              {TYPES.map((type) => (
                <label key={type} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={types.includes(type)} onChange={() => toggleType(type)} />
                  {type}
                </label>
              ))}
            </div>
          </div>
          <Button
            disabled={!resumeId || !jobDescriptionId || types.length === 0 || generateSession.isPending}
            onClick={() =>
              generateSession.mutate(
                { resumeId, jobDescriptionId, types },
                { onSuccess: (session) => router.push(`/interview/${session.id}`) }
              )
            }
          >
            {generateSession.isPending ? "Generating..." : "Generate questions"}
          </Button>
        </CardContent>
      </Card>

      {sessions && sessions.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-4 text-lg font-medium">Past sessions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <Link key={session.id} href={`/interview/${session.id}`}>
                <Card className="transition-colors hover:border-primary">
                  <CardHeader>
                    <CardTitle className="text-base">{session.questions.length} questions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Status: {session.status}
                      {session.overallScore ? ` · Score: ${session.overallScore.toFixed(1)}/10` : ""}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
}
