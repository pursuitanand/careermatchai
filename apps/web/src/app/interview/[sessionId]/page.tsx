"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Mic, MicOff } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { ChatWindow } from "@/components/interview/ChatWindow";
import { QuestionCard } from "@/components/interview/QuestionCard";
import { WebcamPreview } from "@/components/interview/WebcamPreview";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useInterviewSession, useSubmitInterviewAnswer } from "@/hooks/useInterview";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";

export default function InterviewSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { data, isLoading } = useInterviewSession(sessionId);
  const submitAnswer = useSubmitInterviewAnswer();
  const speech = useSpeechRecognition();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");

  if (isLoading || !data) {
    return (
      <PageShell>
        <p className="text-sm text-muted-foreground">Loading session...</p>
      </PageShell>
    );
  }

  const { session, messages } = data;
  const currentQuestion = session.questions[questionIndex];
  const displayedAnswer = speech.isListening ? [answer, speech.transcript].filter(Boolean).join(" ") : answer;

  const toggleMic = () => {
    if (speech.isListening) {
      setAnswer(displayedAnswer);
      speech.stop();
      speech.resetTranscript();
    } else {
      speech.resetTranscript();
      speech.start();
    }
  };

  return (
    <PageShell>
      <h1 className="mb-6 text-2xl font-semibold">Interview Practice</h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Question {questionIndex + 1} of {session.questions.length}
          </p>
          {currentQuestion && <QuestionCard question={currentQuestion} />}

          <div className="space-y-1">
            <Textarea
              rows={6}
              placeholder="Type your answer, or use the mic..."
              value={displayedAnswer}
              readOnly={speech.isListening}
              onChange={(e) => setAnswer(e.target.value)}
            />
            {speech.isListening && (
              <p className="text-xs text-muted-foreground">Listening... stop dictation to edit the text.</p>
            )}
            {speech.isSupported ? (
              <Button type="button" variant="outline" size="sm" onClick={toggleMic}>
                {speech.isListening ? (
                  <>
                    <MicOff className="mr-1.5 h-4 w-4" />
                    Stop dictation
                  </>
                ) : (
                  <>
                    <Mic className="mr-1.5 h-4 w-4" />
                    Dictate answer
                  </>
                )}
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">Speech-to-text isn&apos;t supported in this browser — try Chrome or Edge.</p>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              disabled={!displayedAnswer.trim() || !currentQuestion || submitAnswer.isPending}
              onClick={() => {
                if (!currentQuestion) return;
                const finalAnswer = displayedAnswer;
                if (speech.isListening) speech.stop();
                submitAnswer.mutate(
                  { sessionId: session.id, questionId: currentQuestion.id, answer: finalAnswer },
                  {
                    onSuccess: () => {
                      setAnswer("");
                      speech.resetTranscript();
                      setQuestionIndex((i) => Math.min(i + 1, session.questions.length - 1));
                    },
                  }
                );
              }}
            >
              {submitAnswer.isPending ? "Submitting..." : "Submit answer"}
            </Button>
            <Button
              variant="outline"
              disabled={questionIndex >= session.questions.length - 1}
              onClick={() => setQuestionIndex((i) => Math.min(i + 1, session.questions.length - 1))}
            >
              Skip
            </Button>
          </div>

          <WebcamPreview />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Conversation {session.overallScore ? `· Avg score ${session.overallScore.toFixed(1)}/10` : ""}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChatWindow messages={messages} />
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
