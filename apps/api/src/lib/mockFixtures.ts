import type { AtsOptimizerOutput } from "./langchain/chains/atsOptimizerChain.js";
import type { CoverLetterOutput } from "./langchain/chains/coverLetterChain.js";
import type { GithubAnalysisOutput } from "./langchain/chains/githubAnalysisChain.js";
import type { InterviewChatOutput } from "./langchain/chains/interviewChatChain.js";
import type { InterviewGeneratorOutput } from "./langchain/chains/interviewGeneratorChain.js";
import type { JobMatchOutput } from "./langchain/chains/jobMatchChain.js";
import type { ResumeAnalysisOutput } from "./langchain/chains/resumeAnalysisChain.js";
import type { SkillGapOutput } from "./langchain/chains/skillGapChain.js";
import type { StarAnswerOutput } from "./langchain/chains/starAnswerChain.js";

/**
 * Deterministic fixtures returned by the service layer when MOCK_AI=true
 * (the local-dev default). Shapes match the real chain output schemas
 * exactly, so flipping MOCK_AI=false is a drop-in swap.
 */
export const mockFixtures = {
  resumeAnalysis(): ResumeAnalysisOutput {
    return {
      overallScore: 78,
      atsScore: 72,
      strengths: [
        "Clear, reverse-chronological work history",
        "Strong action verbs in bullet points",
        "Relevant technical skills section",
      ],
      weaknesses: [
        "Few achievements are quantified with metrics",
        "Summary section is generic and could be more targeted",
      ],
      suggestions: [
        "Add measurable outcomes (%, $, time saved) to at least 3 bullet points",
        "Tailor the professional summary to the specific role you're applying for",
        "Move technical skills higher on the page for ATS keyword scanning",
      ],
      formattingIssues: ["Resume uses a two-column layout, which can confuse some ATS parsers"],
    };
  },

  jobMatch(): JobMatchOutput {
    return {
      matchPercent: 68,
      missingSkills: ["Kubernetes", "GraphQL", "Terraform"],
      missingKeywords: ["CI/CD", "microservices", "stakeholder management"],
      suggestedResumeChanges: [
        "Add a bullet describing any container orchestration experience, even informal",
        "Mention any API design work using the term 'GraphQL' or 'REST' explicitly",
        "Include 'CI/CD' explicitly if you've used GitHub Actions, Jenkins, or similar",
      ],
    };
  },

  coverLetter(company: string, title: string): CoverLetterOutput {
    return {
      coverLetter: `Dear Hiring Team at ${company},\n\nI'm excited to apply for the ${title} role. [MOCK_AI=true placeholder — set OPENAI_API_KEY and MOCK_AI=false to generate a real, tailored cover letter based on the selected resume and job description.]\n\nSincerely,\nA CareerMatchAI Candidate`,
    };
  },

  interviewGenerator(types: string[]): InterviewGeneratorOutput {
    const templates: Record<string, string[]> = {
      technical: ["Walk me through a technically challenging project you shipped recently."],
      behavioral: ["Tell me about a time you disagreed with a teammate. How did you resolve it?"],
      manager: ["How do you prioritize competing deadlines across multiple stakeholders?"],
      "system-design": ["Design a URL shortener that needs to handle 10M requests/day."],
      coding: ["Given an array of integers, find the two numbers that sum to a target value."],
    };
    return {
      questions: types.flatMap((type) => (templates[type] ?? []).map((prompt) => ({ type: type as any, prompt }))),
    };
  },

  interviewChat(): InterviewChatOutput {
    return {
      score: 7,
      feedback:
        "[MOCK_AI=true] Good structure overall — consider adding a concrete, measurable result to strengthen the answer.",
      nextQuestionPrompt: "Can you tell me about a time you had to learn a new technology quickly?",
    };
  },

  starAnswer(situation: string): StarAnswerOutput {
    return {
      situation: situation.slice(0, 200),
      task: "[MOCK_AI=true placeholder] Describe what you were responsible for.",
      action: "[MOCK_AI=true placeholder] Describe the specific steps you took.",
      result: "[MOCK_AI=true placeholder] Describe the measurable outcome.",
      improvementSuggestions: [
        "Quantify the result with a number or percentage where possible",
        "Keep the Action section focused on what YOU did, not the team",
      ],
    };
  },

  skillGap(): SkillGapOutput {
    return {
      missingSkills: ["Kubernetes", "GraphQL"],
      prioritized: [
        {
          skill: "Kubernetes",
          priority: "high",
          learningResources: [
            { title: "Kubernetes Basics", url: "https://kubernetes.io/docs/tutorials/kubernetes-basics/", provider: "kubernetes.io" },
          ],
        },
        {
          skill: "GraphQL",
          priority: "medium",
          learningResources: [
            { title: "GraphQL Official Docs", url: "https://graphql.org/learn/", provider: "graphql.org" },
          ],
        },
      ],
    };
  },

  atsOptimizer(): AtsOptimizerOutput {
    return {
      atsScore: 74,
      keywordIssues: ["Missing role-specific keywords like 'stakeholder management'"],
      formattingIssues: ["Avoid tables/columns — some ATS parsers read them out of order"],
      sectionIssues: ["Add a dedicated 'Skills' section near the top"],
      experienceIssues: ["Use consistent past/present tense across bullet points"],
      quantifiedAchievementIssues: ["Fewer than half of bullet points include a number or metric"],
      actionableImprovements: [
        "Add a Skills section with role-relevant keywords",
        "Quantify at least 3 more achievements",
        "Use a single-column layout for maximum ATS compatibility",
      ],
    };
  },

  githubAnalysis(username: string): GithubAnalysisOutput {
    return {
      strengths: [
        `[MOCK_AI=true] ${username}'s repos show consistent, recent activity`,
        "Multiple languages used across projects, suggesting cross-stack comfort",
      ],
      suggestedSkillsToHighlight: ["Open-source collaboration", "Project ownership (solo-maintained repos)"],
      notableProjectsSummary:
        "[MOCK_AI=true placeholder — set OPENAI_API_KEY and MOCK_AI=false for a real summary of this user's most notable public projects.]",
    };
  },
};
