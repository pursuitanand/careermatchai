export type ConversationRole = "user" | "assistant";

export interface ConversationMessage {
  id: string;
  sessionId: string;
  role: ConversationRole;
  content: string;
  createdAt: string;
}
