"use client";

import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useResumes } from "@/hooks/useResumes";
import { useJobDescriptions } from "@/hooks/useJobDescriptions";
import { useGenerateCoverLetter } from "@/hooks/useCoverLetter";

const TONES = ["professional", "friendly", "confident"] as const;

export default function CoverLetterPage() {
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();
  const generate = useGenerateCoverLetter();

  const [resumeId, setResumeId] = useState("");
  const [jobDescriptionId, setJobDescriptionId] = useState("");
  const [tone, setTone] = useState<(typeof TONES)[number]>("professional");

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Cover Letter Generator</h1>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Generate a cover letter</CardTitle>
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
            <Label>Tone</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={tone}
              onChange={(e) => setTone(e.target.value as (typeof TONES)[number])}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <Button
            disabled={!resumeId || !jobDescriptionId || generate.isPending}
            onClick={() => generate.mutate({ resumeId, jobDescriptionId, tone })}
          >
            {generate.isPending ? "Generating..." : "Generate cover letter"}
          </Button>
        </CardContent>
      </Card>

      {generate.data && (
        <Card className="mt-6 max-w-2xl">
          <CardHeader>
            <CardTitle className="text-base">Your cover letter</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-sm">{generate.data}</pre>
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}
