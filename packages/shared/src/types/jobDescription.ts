export interface JobMatchResult {
  matchPercent: number;
  missingSkills: string[];
  missingKeywords: string[];
  suggestedResumeChanges: string[];
  generatedAt: string;
}

export interface JobDescription {
  id: string;
  userId: string;
  title: string;
  company: string;
  rawText: string;
  extractedSkills: string[];
  lastMatch: JobMatchResult | null;
  createdAt: string;
  updatedAt: string;
}
