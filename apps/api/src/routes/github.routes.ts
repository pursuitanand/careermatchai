import { githubAnalysisSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as githubService from "../services/githubService.js";

export async function githubRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/github/analyze",
    {
      schema: {
        tags: ["github"],
        summary: "Analyze a GitHub profile",
        description:
          "Fetches the user's real public (non-fork) repos from the GitHub REST API, then runs the analysis chain " +
          "(or a mocked fixture when MOCK_AI=true) over the aggregated repo data.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(githubAnalysisSchema),
      },
    },
    async (request, reply) => {
      const { username } = githubAnalysisSchema.parse(request.body);
      const result = await githubService.analyzeGitHubProfile(username);
      reply.send(result);
    }
  );
}
