import { loginSchema, registerSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import * as authService from "../services/authService.js";
import { requireAuth } from "../middleware/requireAuth.js";

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post(
    "/auth/register",
    {
      schema: {
        tags: ["auth"],
        summary: "Create an account",
        description: "Registers a new user with email/password and returns a JWT.",
        body: zodToJsonSchema(registerSchema),
      },
    },
    async (request, reply) => {
      const input = registerSchema.parse(request.body);
      const result = await authService.register(input);
      reply.code(201).send(result);
    }
  );

  app.post(
    "/auth/login",
    {
      schema: {
        tags: ["auth"],
        summary: "Log in",
        description: "Exchanges email/password for a JWT.",
        body: zodToJsonSchema(loginSchema),
      },
    },
    async (request, reply) => {
      const input = loginSchema.parse(request.body);
      const result = await authService.login(input);
      reply.send(result);
    }
  );

  // Stub endpoints — real OAuth requires Better Auth/Auth.js wired up with
  // real Google/GitHub credentials, which local JSON-file dev doesn't have.
  app.get(
    "/auth/google",
    {
      schema: {
        tags: ["auth"],
        summary: "Google OAuth (not implemented)",
        description: "Stub — returns 501 until Better Auth/Auth.js is wired up with real Google credentials.",
      },
    },
    async (_request, reply) => {
      reply.code(501).send({ error: "Google OAuth not configured. Wire up Better Auth/Auth.js with real credentials." });
    }
  );
  app.get(
    "/auth/github",
    {
      schema: {
        tags: ["auth"],
        summary: "GitHub OAuth (not implemented)",
        description: "Stub — returns 501 until Better Auth/Auth.js is wired up with real GitHub credentials.",
      },
    },
    async (_request, reply) => {
      reply.code(501).send({ error: "GitHub OAuth not configured. Wire up Better Auth/Auth.js with real credentials." });
    }
  );
  app.get(
    "/auth/linkedin",
    {
      schema: {
        tags: ["auth"],
        summary: "LinkedIn OAuth (not implemented)",
        description:
          "Stub — returns 501. LinkedIn's OpenID Connect sign-in only returns name/email/photo, not profile or " +
          "work history (that needs LinkedIn Partner Program approval, which isn't self-serve). " +
          "For actual profile data, use POST /resumes?source=linkedin-import with a LinkedIn 'Save to PDF' export instead.",
      },
    },
    async (_request, reply) => {
      reply.code(501).send({ error: "LinkedIn OAuth not configured. Wire up Better Auth/Auth.js with real credentials." });
    }
  );

  app.get(
    "/auth/me",
    {
      preHandler: requireAuth,
      schema: {
        tags: ["auth"],
        summary: "Get current user",
        security: [{ bearerAuth: [] }],
      },
    },
    async (request, reply) => {
      const user = await authService.getPublicUserById(request.userId!);
      if (!user) {
        reply.code(404).send({ error: "User not found" });
        return;
      }
      reply.send({ user });
    }
  );
}
