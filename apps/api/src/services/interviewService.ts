import type {
  ConversationMessage,
  GenerateInterviewInput,
  InterviewSession,
  SubmitAnswerInput,
} from "@careermatchai/shared";
import { v4 as uuid } from "uuid";
import { env } from "../env.js";
import { runInterviewChatChain } from "../lib/langchain/chains/interviewChatChain.js";
import { runInterviewGeneratorChain } from "../lib/langchain/chains/interviewGeneratorChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";
import {
  conversationHistoryRepository,
  interviewSessionRepository,
} from "../repositories/index.js";
import { NotFoundError } from "./resumeService.js";
import { getJobDescription } from "./jobMatchService.js";
import { getResume } from "./resumeService.js";

export async function generateInterviewSession(
  userId: string,
  input: GenerateInterviewInput
): Promise<InterviewSession> {
  const resume = await getResume(input.resumeId);
  const jobDescription = await getJobDescription(input.jobDescriptionId);

  const output = env.MOCK_AI
    ? mockFixtures.interviewGenerator(input.types)
    : await runInterviewGeneratorChain({
        resumeText: resume.rawText,
        jobDescriptionText: jobDescription.rawText,
        types: input.types,
      });

  const now = new Date().toISOString();
  return interviewSessionRepository.create({
    id: uuid(),
    userId,
    resumeId: input.resumeId,
    jobDescriptionId: input.jobDescriptionId,
    questions: output.questions.map((q) => ({ id: uuid(), type: q.type, prompt: q.prompt })),
    status: "pending",
    overallScore: null,
    createdAt: now,
    updatedAt: now,
  });
}

export async function listInterviewSessions(userId: string): Promise<InterviewSession[]> {
  return interviewSessionRepository.list({ userId } as never);
}

export async function getInterviewSession(id: string): Promise<InterviewSession> {
  const session = await interviewSessionRepository.findById(id);
  if (!session) throw new NotFoundError("Interview session not found");
  return session;
}

export async function submitInterviewAnswer(
  input: SubmitAnswerInput
): Promise<{ feedback: ConversationMessage; score: number; nextQuestionPrompt: string | null }> {
  const session = await getInterviewSession(input.sessionId);
  const question = session.questions.find((q) => q.id === input.questionId);
  if (!question) throw new NotFoundError("Question not found in this session");

  const now = new Date().toISOString();
  await conversationHistoryRepository.create({
    id: uuid(),
    sessionId: session.id,
    role: "user",
    content: input.answer,
    createdAt: now,
  });

  const output = env.MOCK_AI
    ? mockFixtures.interviewChat()
    : await runInterviewChatChain({ question: question.prompt, answer: input.answer });

  const feedbackMessage = await conversationHistoryRepository.create({
    id: uuid(),
    sessionId: session.id,
    role: "assistant",
    content: output.feedback,
    createdAt: new Date().toISOString(),
  });

  const priorScores = session.overallScore ? [session.overallScore] : [];
  const nextAverage =
    priorScores.length > 0 ? (priorScores[0] + output.score) / 2 : output.score;

  await interviewSessionRepository.update(session.id, {
    status: "in-progress",
    overallScore: nextAverage,
    updatedAt: new Date().toISOString(),
  });

  return { feedback: feedbackMessage, score: output.score, nextQuestionPrompt: output.nextQuestionPrompt };
}

export async function getSessionConversation(sessionId: string): Promise<ConversationMessage[]> {
  return conversationHistoryRepository.list({ sessionId } as never);
}
