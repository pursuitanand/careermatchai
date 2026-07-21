import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { AuthError } from "../services/authService.js";
import { NotFoundError } from "../services/resumeService.js";
import { logger } from "../lib/logger.js";

export function errorHandler(error: FastifyError | Error, request: FastifyRequest, reply: FastifyReply): void {
  if (error instanceof ZodError) {
    reply.code(400).send({ error: "Validation failed", details: error.flatten() });
    return;
  }

  if (error instanceof AuthError) {
    reply.code(401).send({ error: error.message });
    return;
  }

  if (error instanceof NotFoundError) {
    reply.code(404).send({ error: error.message });
    return;
  }

  const statusCode = "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 500;

  if (statusCode >= 500) {
    logger.error({ err: error, url: request.url }, "Unhandled error");
  }

  reply.code(statusCode).send({ error: statusCode >= 500 ? "Internal server error" : error.message });
}
