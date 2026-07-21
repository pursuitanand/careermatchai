import { generateCoverLetterSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as coverLetterService from "../services/coverLetterService.js";

export async function coverLetterRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/cover-letter",
    {
      schema: {
        tags: ["cover-letter"],
        summary: "Generate a cover letter",
        description: "Runs the cover-letter chain (or a mocked fixture when MOCK_AI=true) for a resume + job description pair.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(generateCoverLetterSchema),
      },
    },
    async (request, reply) => {
      const input = generateCoverLetterSchema.parse(request.body);
      const result = await coverLetterService.generateCoverLetter(input);
      reply.send(result);
    }
  );
}
