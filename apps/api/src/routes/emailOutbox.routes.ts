import type { FastifyInstance } from "fastify";
import { requireAuth } from "../middleware/requireAuth.js";
import { emailOutboxRepository } from "../repositories/index.js";

export async function emailOutboxRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.get(
    "/email-outbox",
    {
      schema: {
        tags: ["email-outbox"],
        summary: "List my sent/mocked email reminders",
        description: "With MOCK_EMAIL=true (default), this is the only place mocked reminder emails are visible.",
        security: [{ bearerAuth: [] }],
      },
    },
    async (request, reply) => {
      const emails = await emailOutboxRepository.list({ userId: request.userId! } as never);
      reply.send({ emails: emails.sort((a, b) => b.sentAt.localeCompare(a.sentAt)) });
    }
  );
}
