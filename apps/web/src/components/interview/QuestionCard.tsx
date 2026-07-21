"use client";

import { Volume2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import type { InterviewQuestion } from "@careermatchai/shared";

export function QuestionCard({ question }: { question: InterviewQuestion }) {
  const { isSupported, isSpeaking, speak } = useSpeechSynthesis();

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <Badge variant="secondary">{question.type}</Badge>
        {isSupported && (
          <Button variant="ghost" size="sm" onClick={() => speak(question.prompt)} disabled={isSpeaking}>
            <Volume2 className="mr-1.5 h-4 w-4" />
            {isSpeaking ? "Speaking..." : "Read aloud"}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm">{question.prompt}</p>
      </CardContent>
    </Card>
  );
}
