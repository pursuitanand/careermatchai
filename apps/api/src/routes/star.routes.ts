import { starAnswerSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as starService from "../services/starService.js";

export async function starRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/star-answer",
    {
      schema: {
        tags: ["star"],
        summary: "Generate a STAR answer",
        description: "Runs the STAR-answer chain (or a mocked fixture when MOCK_AI=true) from a rough situation description.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(starAnswerSchema),
      },
    },
    async (request, reply) => {
      const input = starAnswerSchema.parse(request.body);
      const result = await starService.generateStarAnswer(input);
      reply.send(result);
    }
  );
}
