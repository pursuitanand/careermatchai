import { createJobDescriptionSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as jobMatchService from "../services/jobMatchService.js";

export async function jobDescriptionRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/job-descriptions",
    {
      schema: {
        tags: ["job-descriptions"],
        summary: "Save a job description",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(createJobDescriptionSchema),
      },
    },
    async (request, reply) => {
      const input = createJobDescriptionSchema.parse(request.body);
      const jobDescription = await jobMatchService.createJobDescription(request.userId!, input);
      reply.code(201).send({ jobDescription });
    }
  );

  app.get(
    "/job-descriptions",
    { schema: { tags: ["job-descriptions"], summary: "List my job descriptions", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      const jobDescriptions = await jobMatchService.listJobDescriptions(request.userId!);
      reply.send({ jobDescriptions });
    }
  );

  app.get<{ Params: { id: string } }>(
    "/job-descriptions/:id",
    { schema: { tags: ["job-descriptions"], summary: "Get a job description by id", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      const jobDescription = await jobMatchService.getJobDescription(request.params.id);
      reply.send({ jobDescription });
    }
  );

  app.delete<{ Params: { id: string } }>(
    "/job-descriptions/:id",
    { schema: { tags: ["job-descriptions"], summary: "Delete a job description", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      await jobMatchService.deleteJobDescription(request.params.id);
      reply.code(204).send();
    }
  );
}
