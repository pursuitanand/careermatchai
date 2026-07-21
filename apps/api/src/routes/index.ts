import type { FastifyInstance } from "fastify";
import { atsRoutes } from "./ats.routes.js";
import { authRoutes } from "./auth.routes.js";
import { coverLetterRoutes } from "./coverLetter.routes.js";
import { emailOutboxRoutes } from "./emailOutbox.routes.js";
import { githubRoutes } from "./github.routes.js";
import { interviewRoutes } from "./interview.routes.js";
import { jobDescriptionRoutes } from "./jobDescriptions.routes.js";
import { jobMatchRoutes } from "./jobMatch.routes.js";
import { resumeRoutes } from "./resumes.routes.js";
import { scheduledInterviewRoutes } from "./scheduledInterview.routes.js";
import { skillGapRoutes } from "./skillGap.routes.js";
import { starRoutes } from "./star.routes.js";

export async function registerRoutes(app: FastifyInstance): Promise<void> {
  await app.register(
    async (api) => {
      api.get(
        "/health",
        {
          schema: {
            tags: ["health"],
            summary: "Liveness check",
            description: "Returns 200 if the API process is up. No auth required.",
            response: {
              200: {
                type: "object",
                properties: { status: { type: "string", example: "ok" } },
              },
            },
          },
        },
        async () => ({ status: "ok" })
      );
      await api.register(authRoutes);
      await api.register(resumeRoutes);
      await api.register(jobDescriptionRoutes);
      await api.register(jobMatchRoutes);
      await api.register(coverLetterRoutes);
      await api.register(interviewRoutes);
      await api.register(starRoutes);
      await api.register(skillGapRoutes);
      await api.register(atsRoutes);
      await api.register(githubRoutes);
      await api.register(scheduledInterviewRoutes);
      await api.register(emailOutboxRoutes);
    },
    { prefix: "/api" }
  );
}
