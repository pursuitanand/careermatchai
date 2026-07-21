"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { createJobDescriptionSchema, type CreateJobDescriptionInput } from "@careermatchai/shared";
import { PageShell } from "@/components/layout/PageShell";
import { MatchScoreChart } from "@/components/job-match/MatchScoreChart";
import { MissingSkillsList } from "@/components/job-match/MissingSkillsList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useResumes } from "@/hooks/useResumes";
import { useCreateJobDescription, useDeleteJobDescription, useJobDescriptions } from "@/hooks/useJobDescriptions";
import { useJobMatch } from "@/hooks/useJobMatch";

export default function JobMatchPage() {
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();
  const createJobDescription = useCreateJobDescription();
  const deleteJobDescription = useDeleteJobDescription();
  const jobMatch = useJobMatch();

  const [resumeId, setResumeId] = useState("");
  const [jobDescriptionId, setJobDescriptionId] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateJobDescriptionInput>({ resolver: zodResolver(createJobDescriptionSchema) });

  const onCreateJobDescription = handleSubmit((data) => {
    createJobDescription.mutate(data, {
      onSuccess: (jd) => {
        setJobDescriptionId(jd.id);
        reset();
      },
    });
  });

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Job Match</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add a job description</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onCreateJobDescription} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register("title")} />
                {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="company">Company</Label>
                <Input id="company" {...register("company")} />
                {errors.company && <p className="text-sm text-destructive">{errors.company.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rawText">Job description</Label>
                <Textarea id="rawText" rows={6} {...register("rawText")} />
                {errors.rawText && <p className="text-sm text-destructive">{errors.rawText.message}</p>}
              </div>
              <Button type="submit" disabled={createJobDescription.isPending}>
                {createJobDescription.isPending ? "Saving..." : "Save job description"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Run a match</CardTitle>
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
              disabled={!resumeId || !jobDescriptionId || jobMatch.isPending}
              onClick={() => jobMatch.mutate({ resumeId, jobDescriptionId })}
            >
              {jobMatch.isPending ? "Matching..." : "Run match"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {jobDescriptions && jobDescriptions.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Saved job descriptions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {jobDescriptions.map((jd) => (
              <div key={jd.id} className="flex items-center justify-between gap-4 rounded-md border px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{jd.title}</p>
                  <p className="truncate text-sm text-muted-foreground">{jd.company}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  disabled={deleteJobDescription.isPending}
                  onClick={() => {
                    if (confirm(`Delete "${jd.title}" @ ${jd.company}? This can't be undone.`)) {
                      deleteJobDescription.mutate(jd.id, {
                        onSuccess: () => {
                          if (jobDescriptionId === jd.id) setJobDescriptionId("");
                        },
                      });
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {jobMatch.data?.lastMatch && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Results</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-[200px_1fr]">
            <MatchScoreChart matchPercent={jobMatch.data.lastMatch.matchPercent} />
            <div className="space-y-4">
              <MissingSkillsList title="Missing skills" items={jobMatch.data.lastMatch.missingSkills} />
              <MissingSkillsList title="Missing keywords" items={jobMatch.data.lastMatch.missingKeywords} />
              <div>
                <p className="mb-2 text-sm font-medium">Suggested resume changes</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {jobMatch.data.lastMatch.suggestedResumeChanges.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}
