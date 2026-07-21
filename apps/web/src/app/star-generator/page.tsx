"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { starAnswerSchema, type StarAnswerInput } from "@careermatchai/shared";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGenerateStarAnswer } from "@/hooks/useStarAnswer";

export default function StarGeneratorPage() {
  const generate = useGenerateStarAnswer();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StarAnswerInput>({ resolver: zodResolver(starAnswerSchema) });

  const onSubmit = handleSubmit((data) => generate.mutate(data));

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">STAR Answer Generator</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Describe the situation</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="role">Your role (optional)</Label>
                <Input id="role" {...register("role")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="situation">What happened?</Label>
                <Textarea id="situation" rows={8} {...register("situation")} />
                {errors.situation && <p className="text-sm text-destructive">{errors.situation.message}</p>}
              </div>
              <Button type="submit" disabled={generate.isPending}>
                {generate.isPending ? "Generating..." : "Generate STAR answer"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {generate.data && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your STAR answer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="font-medium">Situation</p>
                <p className="text-muted-foreground">{generate.data.situation}</p>
              </div>
              <div>
                <p className="font-medium">Task</p>
                <p className="text-muted-foreground">{generate.data.task}</p>
              </div>
              <div>
                <p className="font-medium">Action</p>
                <p className="text-muted-foreground">{generate.data.action}</p>
              </div>
              <div>
                <p className="font-medium">Result</p>
                <p className="text-muted-foreground">{generate.data.result}</p>
              </div>
              <div>
                <p className="font-medium">Improvement suggestions</p>
                <ul className="text-muted-foreground">
                  {generate.data.improvementSuggestions.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </PageShell>
  );
}
