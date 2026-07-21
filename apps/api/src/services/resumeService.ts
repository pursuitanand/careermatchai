import path from "node:path";
import { promises as fs } from "node:fs";
import type { Resume, ResumeSource } from "@careermatchai/shared";
import { v4 as uuid } from "uuid";
import { env } from "../env.js";
import { UPLOADS_DIR, ensureUploadsDir } from "../lib/jsonStore.js";
import { detectFileType, parseDocument } from "../lib/documentParser.js";
import { runResumeAnalysisChain } from "../lib/langchain/chains/resumeAnalysisChain.js";
import { mockFixtures } from "../lib/mockFixtures.js";
import { resumeRepository } from "../repositories/index.js";

export class UnsupportedFileTypeError extends Error {}
export class NotFoundError extends Error {}

export async function uploadResume(input: {
  userId: string;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
  source?: ResumeSource;
}): Promise<Resume> {
  const fileType = detectFileType(input.fileName, input.mimeType);
  if (!fileType) {
    throw new UnsupportedFileTypeError("Only PDF and DOCX resumes are supported");
  }

  const rawText = await parseDocument(input.buffer, fileType);

  await ensureUploadsDir();
  const id = uuid();
  const storedFileName = `${id}-${input.fileName}`;
  const storagePath = path.join(UPLOADS_DIR, storedFileName);
  await fs.writeFile(storagePath, input.buffer);

  const now = new Date().toISOString();
  return resumeRepository.create({
    id,
    userId: input.userId,
    fileName: input.fileName,
    fileType,
    storagePath,
    rawText,
    source: input.source ?? "upload",
    analysis: null,
    createdAt: now,
    updatedAt: now,
  });
}

export async function listResumes(userId: string): Promise<Resume[]> {
  return resumeRepository.list({ userId } as never);
}

export async function getResume(resumeId: string): Promise<Resume> {
  const resume = await resumeRepository.findById(resumeId);
  if (!resume) throw new NotFoundError("Resume not found");
  return resume;
}

export async function deleteResume(resumeId: string): Promise<void> {
  const resume = await getResume(resumeId);
  const deleted = await resumeRepository.delete(resumeId);
  if (!deleted) throw new NotFoundError("Resume not found");

  await fs.unlink(resume.storagePath).catch(() => undefined);
}

export async function analyzeResume(resumeId: string): Promise<Resume> {
  const resume = await getResume(resumeId);

  const output = env.MOCK_AI ? mockFixtures.resumeAnalysis() : await runResumeAnalysisChain(resume.rawText);

  const updated = await resumeRepository.update(resumeId, {
    analysis: { ...output, generatedAt: new Date().toISOString() },
    updatedAt: new Date().toISOString(),
  });
  if (!updated) throw new NotFoundError("Resume not found");
  return updated;
}
