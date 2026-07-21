import Fastify from "fastify";
import { env } from "./env.js";
import { logger } from "./lib/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { registerPlugins } from "./plugins/registerPlugins.js";
import { registerSwagger } from "./plugins/swagger.js";
import { registerRoutes } from "./routes/index.js";

async function main() {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === "production" ? "info" : "debug",
      transport:
        env.NODE_ENV === "production"
          ? undefined
          : { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss" } },
    },
  });

  app.setErrorHandler(errorHandler);

  await registerPlugins(app);
  await registerSwagger(app);
  await registerRoutes(app);

  await app.listen({ port: env.PORT, host: "0.0.0.0" });
  logger.info(`CareerMatchAI API listening on http://localhost:${env.PORT} (MOCK_AI=${env.MOCK_AI})`);
  logger.info(`Swagger docs at http://localhost:${env.PORT}/api/docs`);
}

main().catch((err) => {
  logger.error(err, "Failed to start server");
  process.exit(1);
});
