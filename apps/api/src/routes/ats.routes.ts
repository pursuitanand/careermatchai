import { z } from "zod";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as atsService from "../services/atsService.js";

const atsBodySchema = z.object({ resumeId: z.string().min(1) });

export async function atsRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/ats-check",
    {
      schema: {
        tags: ["ats"],
        summary: "Run an ATS compatibility check",
        description: "Runs the ATS-optimizer chain (or a mocked fixture when MOCK_AI=true) for a resume.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(atsBodySchema),
      },
    },
    async (request, reply) => {
      const { resumeId } = atsBodySchema.parse(request.body);
      const result = await atsService.analyzeAtsCompatibility(resumeId);
      reply.send(result);
    }
  );
}
