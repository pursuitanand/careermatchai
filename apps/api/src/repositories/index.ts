import type {
  ConversationMessage,
  EmailRecord,
  Feedback,
  InterviewSession,
  JobDescription,
  PromptTemplate,
  Resume,
  ScheduledInterview,
  Skill,
  User,
} from "@careermatchai/shared";
import { JsonFileRepository } from "./jsonFileRepository.js";

export const userRepository = new JsonFileRepository<User>("users");
export const resumeRepository = new JsonFileRepository<Resume>("resumes");
export const jobDescriptionRepository = new JsonFileRepository<JobDescription>("jobDescriptions");
export const interviewSessionRepository = new JsonFileRepository<InterviewSession>("interviewSessions");
export const feedbackRepository = new JsonFileRepository<Feedback>("feedback");
export const conversationHistoryRepository = new JsonFileRepository<ConversationMessage>(
  "conversationHistory"
);
export const skillRepository = new JsonFileRepository<Skill>("skills");
export const promptTemplateRepository = new JsonFileRepository<PromptTemplate>("promptTemplates");
export const scheduledInterviewRepository = new JsonFileRepository<ScheduledInterview>("scheduledInterviews");
export const emailOutboxRepository = new JsonFileRepository<EmailRecord>("emailOutbox");
