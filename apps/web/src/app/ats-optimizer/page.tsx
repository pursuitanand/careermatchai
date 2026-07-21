"use client";

import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { ScoreCard } from "@/components/resume/ScoreCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useResumes } from "@/hooks/useResumes";
import { useAtsCheck } from "@/hooks/useAts";

const ISSUE_SECTIONS: Array<{ key: keyof NonNullable<ReturnType<typeof useAtsCheck>["data"]>; label: string }> = [
  { key: "keywordIssues", label: "Keyword Issues" },
  { key: "formattingIssues", label: "Formatting Issues" },
  { key: "sectionIssues", label: "Section Issues" },
  { key: "experienceIssues", label: "Experience Issues" },
  { key: "quantifiedAchievementIssues", label: "Quantified Achievements" },
];

export default function AtsOptimizerPage() {
  const { data: resumes } = useResumes();
  const atsCheck = useAtsCheck();
  const [resumeId, setResumeId] = useState("");

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">ATS Optimizer</h1>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Check ATS compatibility</CardTitle>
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
          <Button disabled={!resumeId || atsCheck.isPending} onClick={() => atsCheck.mutate(resumeId)}>
            {atsCheck.isPending ? "Checking..." : "Run ATS check"}
          </Button>
        </CardContent>
      </Card>

      {atsCheck.data && (
        <div className="mt-6 max-w-3xl space-y-6">
          <ScoreCard label="ATS Score" score={atsCheck.data.atsScore} />

          {ISSUE_SECTIONS.map(({ key, label }) => {
            const items = atsCheck.data![key] as string[];
            if (!items?.length) return null;
            return (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="text-base">{label}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  {items.map((issue) => (
                    <p key={issue}>• {issue}</p>
                  ))}
                </CardContent>
              </Card>
            );
          })}

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Actionable Improvements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              {atsCheck.data.actionableImprovements.map((s) => (
                <p key={s}>• {s}</p>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </PageShell>
  );
}
