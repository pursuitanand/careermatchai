import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  OPENAI_API_KEY: z.string().optional().default(""),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  OPENAI_EMBEDDING_MODEL: z.string().default("text-embedding-3-small"),
  MOCK_AI: z
    .string()
    .default("true")
    .transform((v) => v.toLowerCase() !== "false"),
  REDIS_URL: z.string().optional().default(""),
  DATABASE_URL: z.string().optional().default(""),
  GITHUB_TOKEN: z.string().optional().default(""),
  MOCK_EMAIL: z
    .string()
    .default("true")
    .transform((v) => v.toLowerCase() !== "false"),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASSWORD: z.string().optional().default(""),
  SMTP_FROM: z.string().optional().default("CareerMatchAI <no-reply@careermatchai.dev>"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  throw new Error("Failed to load environment configuration. Check apps/api/.env against .env.example.");
}

export const env = parsed.data;
