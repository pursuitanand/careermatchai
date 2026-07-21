"use client";

import { useParams } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { ScoreCard } from "@/components/resume/ScoreCard";
import { StrengthsWeaknesses } from "@/components/resume/StrengthsWeaknesses";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAnalyzeResume, useResume } from "@/hooks/useResumes";

export default function ResumeAnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const { data: resume, isLoading } = useResume(id);
  const analyze = useAnalyzeResume();

  if (isLoading || !resume) {
    return (
      <PageShell>
        <p className="text-sm text-muted-foreground">Loading resume...</p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{resume.fileName}</h1>
        <Button onClick={() => analyze.mutate(resume.id)} disabled={analyze.isPending}>
          {analyze.isPending ? "Analyzing..." : resume.analysis ? "Re-analyze" : "Analyze resume"}
        </Button>
      </div>

      {resume.analysis ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <ScoreCard label="Overall Score" score={resume.analysis.overallScore} />
            <ScoreCard label="ATS Compatibility" score={resume.analysis.atsScore} />
          </div>

          <StrengthsWeaknesses strengths={resume.analysis.strengths} weaknesses={resume.analysis.weaknesses} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Suggestions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {resume.analysis.suggestions.map((s) => (
                <p key={s}>• {s}</p>
              ))}
            </CardContent>
          </Card>

          {resume.analysis.formattingIssues.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Formatting Issues</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {resume.analysis.formattingIssues.map((s) => (
                  <p key={s}>• {s}</p>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Run analysis to see your score, strengths, and suggestions.</p>
      )}
    </PageShell>
  );
}
