import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ConversationMessage,
  GenerateInterviewInput,
  InterviewSession,
  SubmitAnswerInput,
} from "@careermatchai/shared";
import { apiClient } from "@/lib/api-client";

export function useInterviewSessions() {
  return useQuery({
    queryKey: ["interview-sessions"],
    queryFn: () =>
      apiClient.get<{ sessions: InterviewSession[] }>("/interview/sessions").then((r) => r.sessions),
  });
}

export function useInterviewSession(id: string | undefined) {
  return useQuery({
    queryKey: ["interview-sessions", id],
    queryFn: () =>
      apiClient.get<{ session: InterviewSession; messages: ConversationMessage[] }>(
        `/interview/sessions/${id}`
      ),
    enabled: Boolean(id),
  });
}

export function useGenerateInterviewSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GenerateInterviewInput) =>
      apiClient.post<{ session: InterviewSession }>("/interview/sessions", input).then((r) => r.session),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["interview-sessions"] }),
  });
}

export function useSubmitInterviewAnswer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SubmitAnswerInput) =>
      apiClient.post<{ score: number; nextQuestionPrompt: string | null }>("/interview/answers", input),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ["interview-sessions", variables.sessionId] }),
  });
}
