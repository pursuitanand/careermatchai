"use client";

import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useResumes } from "@/hooks/useResumes";
import { useJobDescriptions } from "@/hooks/useJobDescriptions";

export default function DashboardPage() {
  const { data: resumes } = useResumes();
  const { data: jobDescriptions } = useJobDescriptions();

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Resumes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{resumes?.length ?? 0}</p>
            <Link href="/resumes" className="text-sm text-primary underline-offset-4 hover:underline">
              Manage resumes
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Job Descriptions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{jobDescriptions?.length ?? 0}</p>
            <Link href="/job-match" className="text-sm text-primary underline-offset-4 hover:underline">
              Match a job
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Interview Prep</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Generate tailored questions and practice live.</p>
            <Link href="/interview" className="text-sm text-primary underline-offset-4 hover:underline">
              Start practicing
            </Link>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
