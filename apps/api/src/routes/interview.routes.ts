import { generateInterviewSchema, submitAnswerSchema } from "@careermatchai/shared";
import type { FastifyInstance } from "fastify";
import { zodToJsonSchema } from "zod-to-json-schema";
import { requireAuth } from "../middleware/requireAuth.js";
import * as interviewService from "../services/interviewService.js";

export async function interviewRoutes(app: FastifyInstance): Promise<void> {
  app.addHook("preHandler", requireAuth);

  app.post(
    "/interview/sessions",
    {
      schema: {
        tags: ["interview"],
        summary: "Generate an interview practice session",
        description: "Runs the interview-generator chain (or a mocked fixture when MOCK_AI=true) for the requested question types.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(generateInterviewSchema),
      },
    },
    async (request, reply) => {
      const input = generateInterviewSchema.parse(request.body);
      const session = await interviewService.generateInterviewSession(request.userId!, input);
      reply.code(201).send({ session });
    }
  );

  app.get(
    "/interview/sessions",
    { schema: { tags: ["interview"], summary: "List my interview sessions", security: [{ bearerAuth: [] }] } },
    async (request, reply) => {
      const sessions = await interviewService.listInterviewSessions(request.userId!);
      reply.send({ sessions });
    }
  );

  app.get<{ Params: { id: string } }>(
    "/interview/sessions/:id",
    {
      schema: {
        tags: ["interview"],
        summary: "Get a session with its conversation history",
        security: [{ bearerAuth: [] }],
      },
    },
    async (request, reply) => {
      const session = await interviewService.getInterviewSession(request.params.id);
      const messages = await interviewService.getSessionConversation(request.params.id);
      reply.send({ session, messages });
    }
  );

  app.post(
    "/interview/answers",
    {
      schema: {
        tags: ["interview"],
        summary: "Submit an answer and get feedback",
        description: "Runs the interview-chat chain (or a mocked fixture when MOCK_AI=true), scores the answer, and suggests the next question.",
        security: [{ bearerAuth: [] }],
        body: zodToJsonSchema(submitAnswerSchema),
      },
    },
    async (request, reply) => {
      const input = submitAnswerSchema.parse(request.body);
      const result = await interviewService.submitInterviewAnswer(input);
      reply.send(result);
    }
  );
}
