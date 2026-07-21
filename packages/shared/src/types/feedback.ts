export type FeedbackTargetType =
  | "resume"
  | "interview-answer"
  | "cover-letter"
  | "star-answer";

export interface Feedback {
  id: string;
  userId: string;
  targetType: FeedbackTargetType;
  targetId: string;
  score: number | null;
  content: string;
  createdAt: string;
}
