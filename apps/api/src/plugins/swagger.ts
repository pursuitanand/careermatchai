import swagger from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
import type { FastifyInstance } from "fastify";
import { env } from "../env.js";

export async function registerSwagger(app: FastifyInstance): Promise<void> {
  await app.register(swagger, {
    openapi: {
      openapi: "3.0.3",
      info: {
        title: "CareerMatchAI API",
        description:
          "AI career coach API: resume analysis, job matching, cover letters, interview prep, STAR answers, skill-gap analysis, and ATS checks. " +
          `Running with MOCK_AI=${env.MOCK_AI} — mocked AI responses ${env.MOCK_AI ? "are" : "are not"} in use.`,
        version: "0.1.0",
      },
      servers: [{ url: `http://localhost:${env.PORT}`, description: "Local dev" }],
      tags: [
        { name: "health", description: "Service liveness" },
        { name: "auth", description: "Register, login, current user" },
        { name: "resumes", description: "Upload, list, analyze, delete resumes" },
        { name: "job-descriptions", description: "Save and manage job descriptions" },
        { name: "job-match", description: "Resume-to-job match scoring" },
        { name: "cover-letter", description: "Cover letter generation" },
        { name: "interview", description: "Interview question generation and practice chat" },
        { name: "star", description: "STAR answer generation" },
        { name: "skill-gap", description: "Skill gap analysis" },
        { name: "ats", description: "ATS compatibility checks" },
        { name: "github", description: "GitHub public repo analysis" },
        { name: "scheduled-interviews", description: "Upcoming interview scheduling + .ics calendar downloads" },
        { name: "email-outbox", description: "Mocked/sent email reminders" },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
            description: "Token returned by POST /api/auth/login or /api/auth/register",
          },
        },
      },
    },
  });

  await app.register(swaggerUI, {
    routePrefix: "/api/docs",
  });

  // Route schemas below are documentation only. Request validation stays
  // fully owned by the zod schemas already used in each route handler
  // (see errorHandler.ts's ZodError branch) — this no-op validator
  // compiler stops Fastify's default AJV validator from *also* enforcing
  // the same `schema.body` blocks and producing a second, differently
  // shaped 400 response.
  app.setValidatorCompiler(() => () => true);
}
