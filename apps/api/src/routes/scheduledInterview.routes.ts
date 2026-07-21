import { createScheduledInterviewSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as scheduledInterviewService from "../services/scheduledInterviewService.js";

export async function scheduledInterviewRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/scheduled-interviews",
    {
      schema: {
        tags: ["scheduled-interviews"],
        summary: "Schedule an upcoming interview",
        description:
          "Creates a scheduled interview entry. If reminderMinutesBefore is set, an email reminder is scheduled " +
          "(mocked to the email outbox by default — see MOCK_EMAIL).",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(createScheduledInterviewSchema),
      },
    },
    async (request, reply) => {
      const input = createScheduledInterviewSchema.parse(request.body);
      const scheduledInterview = await scheduledInterviewService.createScheduledInterview(request.userId!, input);
      reply.code(201).send({ scheduledInterview });
    }
  );

  app.get(
    "/scheduled-interviews",
    { schema: { tags: ["scheduled-interviews"], summary: "List my scheduled interviews", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      const scheduledInterviews = await scheduledInterviewService.listScheduledInterviews(request.userId!);
      reply.send({ scheduledInterviews });
    }
  );

  app.delete<{ Params: { id: string } }>(
    "/scheduled-interviews/:id",
    { schema: { tags: ["scheduled-interviews"], summary: "Cancel a scheduled interview", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      await scheduledInterviewService.deleteScheduledInterview(request.params.id);
      reply.code(204).send();
    }
  );

  app.get<{ Params: { id: string } }>(
    "/scheduled-interviews/:id/calendar.ics",
    {
      schema: {
        tags: ["scheduled-interviews"],
        summary: "Download a .ics calendar invite",
        description: "Returns a standard iCalendar (RFC 5545) file — opens in Google Calendar, Outlook, Apple Calendar, etc.",
        security: [{ bearerAuth: [] }],
      },
    },
    async (request, reply) => {
      const ics = await scheduledInterviewService.getIcsContent(request.params.id);
      reply
        .header("Content-Type", "text/calendar; charset=utf-8")
        .header("Content-Disposition", `attachment; filename="interview-${request.params.id}.ics"`)
        .send(ics);
    }
  );
}
