import type { FastifyReply, FastifyRequest } from "fastify";
import { verifyAuthToken } from "../lib/jwt.js";

export async function requireAuth(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    await reply.code(401).send({ error: "Missing Authorization header" });
    return;
  }

  try {
    const payload = verifyAuthToken(header.slice("Bearer ".length));
    request.userId = payload.userId;
  } catch {
    await reply.code(401).send({ error: "Invalid or expired token" });
  }
}
