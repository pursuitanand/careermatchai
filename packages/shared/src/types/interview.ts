export type InterviewQuestionType =
  | "technical"
  | "behavioral"
  | "manager"
  | "system-design"
  | "coding";

export interface InterviewQuestion {
  id: string;
  type: InterviewQuestionType;
  prompt: string;
}

export type InterviewSessionStatus = "pending" | "in-progress" | "completed";

export interface InterviewSession {
  id: string;
  userId: string;
  resumeId: string | null;
  jobDescriptionId: string | null;
  questions: InterviewQuestion[];
  status: InterviewSessionStatus;
  overallScore: number | null;
  createdAt: string;
  updatedAt: string;
}
