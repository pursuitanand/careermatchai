export interface ResumeAnalysis {
  overallScore: number;
  atsScore: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  formattingIssues: string[];
  generatedAt: string;
}

export type ResumeSource = "upload" | "linkedin-import";

export interface Resume {
  id: string;
  userId: string;
  fileName: string;
  fileType: "pdf" | "docx";
  storagePath: string;
  rawText: string;
  source?: ResumeSource;
  analysis: ResumeAnalysis | null;
  createdAt: string;
  updatedAt: string;
}
