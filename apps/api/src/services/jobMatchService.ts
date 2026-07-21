import type { CreateJobDescriptionInput, JobDescription } from "@careermatchai/shared";
import { v4 as uuid } from "uuid";
import { env } from "../env.js";
import { runJobMatchChain } from "../lib/langchain/chains/jobMatchChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";
import { jobDescriptionRepository } from "../repositories/index.js";
import { getResume, NotFoundError } from "./resumeService.js";

export async function createJobDescription(
  userId: string,
  input: CreateJobDescriptionInput
): Promise<JobDescription> {
  const now = new Date().toISOString();
  return jobDescriptionRepository.create({
    id: uuid(),
    userId,
    title: input.title,
    company: input.company,
    rawText: input.rawText,
    extractedSkills: [],
    lastMatch: null,
    createdAt: now,
    updatedAt: now,
  });
}

export async function listJobDescriptions(userId: string): Promise<JobDescription[]> {
  return jobDescriptionRepository.list({ userId } as never);
}

export async function getJobDescription(id: string): Promise<JobDescription> {
  const jd = await jobDescriptionRepository.findById(id);
  if (!jd) throw new NotFoundError("Job description not found");
  return jd;
}

export async function deleteJobDescription(id: string): Promise<void> {
  const deleted = await jobDescriptionRepository.delete(id);
  if (!deleted) throw new NotFoundError("Job description not found");
}

export async function matchResumeToJob(resumeId: string, jobDescriptionId: string): Promise<JobDescription> {
  const resume = await getResume(resumeId);
  const jobDescription = await getJobDescription(jobDescriptionId);

  const output = env.MOCK_AI
    ? mockFixtures.jobMatch()
    : await runJobMatchChain(resume.rawText, jobDescription.rawText);

  const updated = await jobDescriptionRepository.update(jobDescriptionId, {
    lastMatch: { ...output, generatedAt: new Date().toISOString() },
    updatedAt: new Date().toISOString(),
  });
  if (!updated) throw new NotFoundError("Job description not found");
  return updated;
}
