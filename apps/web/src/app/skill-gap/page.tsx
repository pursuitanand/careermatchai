"use client";

import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { SkillGapChart } from "@/components/charts/SkillGapChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useResumes } from "@/hooks/useResumes";
import { useJobDescriptions } from "@/hooks/useJobDescriptions";
import { useSkillGap } from "@/hooks/useSkillGap";

export default function SkillGapPage() {
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();
  const skillGap = useSkillGap();

  const [resumeId, setResumeId] = useState("");
  const [jobDescriptionId, setJobDescriptionId] = useState("");

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Skill Gap Analyzer</h1>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">Compare resume vs. job description</CardTitle>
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
          <Button
            disabled={!resumeId || !jobDescriptionId || skillGap.isPending}
            onClick={() => skillGap.mutate({ resumeId, jobDescriptionId })}
          >
            {skillGap.isPending ? "Analyzing..." : "Analyze skill gap"}
          </Button>
        </CardContent>
      </Card>

      {skillGap.data && (
        <Card className="mt-6 max-w-3xl">
          <CardHeader>
            <CardTitle className="text-base">Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <SkillGapChart items={skillGap.data.prioritized} />
            <div className="space-y-4">
              {skillGap.data.prioritized.map((item) => (
                <div key={item.skill} className="flex items-start justify-between gap-4 border-b pb-3">
                  <div>
                    <p className="font-medium">{item.skill}</p>
                    <ul className="mt-1 text-sm text-muted-foreground">
                      {item.learningResources.map((resource) => (
                        <li key={resource.url}>
                          <a href={resource.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                            {resource.title} ({resource.provider})
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Badge variant={item.priority === "high" ? "destructive" : "secondary"}>{item.priority}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}
