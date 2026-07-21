import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as jobMatchService from "../services/jobMatchService.js";

const matchBodySchema = z.object({
  resumeId: z.string().min(1),
  jobDescriptionId: z.string().min(1),
});

export async function jobMatchRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/job-match",
    {
      schema: {
        tags: ["job-match"],
        summary: "Score a resume against a job description",
        description:
          "Runs the job-match chain (or a mocked fixture when MOCK_AI=true) and persists the result on the job description.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(matchBodySchema),
      },
    },
    async (request, reply) => {
      const { resumeId, jobDescriptionId } = matchBodySchema.parse(request.body);
      const jobDescription = await jobMatchService.matchResumeToJob(resumeId, jobDescriptionId);
      reply.send({ jobDescription });
    }
  );
}
