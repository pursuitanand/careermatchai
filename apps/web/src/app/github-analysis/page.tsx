"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { LanguageBreakdownChart } from "@/components/charts/LanguageBreakdownChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { useGitHubAnalysis } from "@/hooks/useGitHubAnalysis";

export default function GitHubAnalysisPage() {
  const [username, setUsername] = useState("");
  const analyze = useGitHubAnalysis();

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">GitHub Analysis</h1>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle className="text-base">Analyze a GitHub profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="username">GitHub username</Label>
            <Input
              id="username"
              placeholder="e.g. torvalds"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <Button disabled={!username.trim() || analyze.isPending} onClick={() => analyze.mutate({ username })}>
            {analyze.isPending ? "Analyzing..." : "Analyze"}
          </Button>
          {analyze.isError && (
            <p className="text-sm text-destructive">
              {analyze.error instanceof ApiError ? analyze.error.message : "Something went wrong"}
            </p>
          )}
        </CardContent>
      </Card>

      {analyze.data && (
        <div className="mt-6 max-w-4xl space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Language breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-3 text-sm text-muted-foreground">
                  {analyze.data.profile.repoCount} public (non-fork) repos
                </p>
                <LanguageBreakdownChart languageBreakdown={analyze.data.profile.languageBreakdown} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Strengths</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {analyze.data.analysis.strengths.map((s) => (
                  <p key={s}>• {s}</p>
                ))}
                <p className="mt-3 font-medium">Skills to highlight</p>
                <div className="flex flex-wrap gap-2">
                  {analyze.data.analysis.suggestedSkillsToHighlight.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Notable projects</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{analyze.data.analysis.notableProjectsSummary}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top repos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {analyze.data.profile.topRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-md border p-3 text-sm transition-colors hover:border-primary"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{repo.name}</span>
                    <span className="flex shrink-0 items-center gap-1 text-muted-foreground">
                      <Star className="h-3.5 w-3.5" />
                      {repo.stars}
                    </span>
                  </div>
                  {repo.description && <p className="mt-1 text-muted-foreground">{repo.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {repo.language && <Badge variant="outline">{repo.language}</Badge>}
                    {repo.topics.map((topic) => (
                      <Badge key={topic} variant="secondary">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </a>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </PageShell>
  );
}
