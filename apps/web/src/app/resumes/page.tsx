"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { LinkedInImportCard } from "@/components/resume/LinkedInImportCard";
import { UploadDropzone } from "@/components/resume/UploadDropzone";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDeleteResume, useResumes, useUploadResume } from "@/hooks/useResumes";

export default function ResumesPage() {
  const { data: resumes, isLoading } = useResumes();
  const upload = useUploadResume();
  const deleteResume = useDeleteResume();

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Resumes</h1>

      <div className="mb-8 grid gap-4 md:grid-cols-2 md:max-w-3xl">
        <UploadDropzone disabled={upload.isPending} onFileSelected={(file) => upload.mutate({ file })} />
        <LinkedInImportCard
          disabled={upload.isPending}
          onFileSelected={(file) => upload.mutate({ file, source: "linkedin-import" })}
        />
      </div>
      {upload.isPending && <p className="mb-4 text-sm text-muted-foreground">Uploading and parsing...</p>}
      {upload.isError && <p className="mb-4 text-sm text-destructive">Upload failed. Try a PDF or DOCX file.</p>}

      {isLoading && <p className="text-sm text-muted-foreground">Loading resumes...</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resumes?.map((resume) => (
          <Card key={resume.id} className="transition-colors hover:border-primary">
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <Link href={`/resumes/${resume.id}`} className="min-w-0 flex-1">
                <CardTitle className="truncate text-base">{resume.fileName}</CardTitle>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                disabled={deleteResume.isPending}
                onClick={() => {
                  if (confirm(`Delete "${resume.fileName}"? This can't be undone.`)) {
                    deleteResume.mutate(resume.id);
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardHeader>
            <Link href={`/resumes/${resume.id}`}>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {resume.analysis ? `Overall score: ${resume.analysis.overallScore}` : "Not analyzed yet"}
                </p>
                {resume.source === "linkedin-import" && <Badge variant="secondary">LinkedIn import</Badge>}
              </CardContent>
            </Link>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
