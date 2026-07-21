export interface LearningResource {
  title: string;
  url: string;
  provider: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  learningResources: LearningResource[];
}

export interface SkillGapResult {
  missingSkills: string[];
  prioritized: Array<{
    skill: string;
    priority: "high" | "medium" | "low";
    learningResources: LearningResource[];
  }>;
  generatedAt: string;
}
