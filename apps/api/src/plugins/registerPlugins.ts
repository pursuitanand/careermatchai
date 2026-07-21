import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import sensible from "@fastify/sensible";
import type { FastifyInstance } from "fastify";

export async function registerPlugins(app: FastifyInstance): Promise<void> {
  await app.register(cors, { origin: true });
  await app.register(sensible);
  await app.register(multipart, {
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB, plenty for resume PDFs/DOCX
  });
}
