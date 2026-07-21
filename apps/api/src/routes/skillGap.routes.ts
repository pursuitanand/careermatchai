import { skillGapSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as skillGapService from "../services/skillGapService.js";

export async function skillGapRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/skill-gap",
    {
      schema: {
        tags: ["skill-gap"],
        summary: "Analyze skill gap",
        description: "Runs the skill-gap chain (or a mocked fixture when MOCK_AI=true) for a resume + job description pair.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(skillGapSchema),
      },
    },
    async (request, reply) => {
      const input = skillGapSchema.parse(request.body);
      const result = await skillGapService.analyzeSkillGap(input);
      reply.send(result);
    }
  );
}
