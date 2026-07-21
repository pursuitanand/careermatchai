import type { ResumeSource } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { requireAuth } from "../middleware/requireAuth.js";
import * as resumeService from "../services/resumeService.js";

const uploadQuerySchema = z.object({
  source: z.enum(["upload", "linkedin-import"]).optional().default("upload"),
});

export async function resumeRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post<{ Querystring: { source?: string } }>(
    "/resumes",
    {
      schema: {
        tags: ["resumes"],
        summary: "Upload a resume",
        description:
          "Multipart upload (field name 'file'). Accepts PDF or DOCX and parses it to raw text. " +
          "Optional ?source=linkedin-import query param tags the resume as imported from a LinkedIn 'Save to PDF' export.",
        security: [{ bearerAuth: [] }],
        consumes: ["multipart/form-data"],
      },
    },
    async (request, reply) => {
      const { source } = uploadQuerySchema.parse(request.query) as { source: ResumeSource };
      const file = await request.file();
      if (!file) {
        reply.code(400).send({ error: "No file uploaded (expected multipart field 'file')" });
        return;
      }
      const buffer = await file.toBuffer();
      const resume = await resumeService.uploadResume({
        userId: request.userId!,
        fileName: file.filename,
        mimeType: file.mimetype,
        buffer,
        source,
      });
      reply.code(201).send({ resume });
    }
  );

  app.get(
    "/resumes",
    { schema: { tags: ["resumes"], summary: "List my resumes", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      const resumes = await resumeService.listResumes(request.userId!);
      reply.send({ resumes });
    }
  );

  app.get<{ Params: { id: string } }>(
    "/resumes/:id",
    { schema: { tags: ["resumes"], summary: "Get a resume by id", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      const resume = await resumeService.getResume(request.params.id);
      reply.send({ resume });
    }
  );

  app.post<{ Params: { id: string } }>(
    "/resumes/:id/analysis",
    {
      schema: {
        tags: ["resumes"],
        summary: "Analyze a resume",
        description: "Runs the resume analysis chain (or a mocked fixture when MOCK_AI=true) and persists the result.",
        security: [{ bearerAuth: [] }],
      },
    },
    async (request, reply) => {
      const resume = await resumeService.analyzeResume(request.params.id);
      reply.send({ resume });
    }
  );

  app.delete<{ Params: { id: string } }>(
    "/resumes/:id",
    { schema: { tags: ["resumes"], summary: "Delete a resume", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      await resumeService.deleteResume(request.params.id);
      reply.code(204).send();
    }
  );
}
