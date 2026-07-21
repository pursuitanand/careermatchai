import { v4 as uuid } from "uuid";
import nodemailer from "nodemailer";
import { env } from "../env.js";
import { emailOutboxRepository } from "../repositories/index.js";
import { logger } from "./logger.js";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    });
  }
  return transporter;
}

export interface SendEmailInput {
  userId: string;
  to: string;
  subject: string;
  text: string;
}

/**
 * Sends an email, or — when MOCK_EMAIL=true (the local-dev default) — just
 * records it in the email outbox (GET /api/email-outbox) instead. Real
 * sending activates once SMTP_HOST/SMTP_USER/SMTP_PASSWORD are configured
 * and MOCK_EMAIL=false, same on/off pattern as MOCK_AI.
 */
export async function sendEmail(input: SendEmailInput): Promise<void> {
  const mocked = env.MOCK_EMAIL;

  if (!mocked) {
    await getTransporter().sendMail({
      from: env.SMTP_FROM,
      to: input.to,
      subject: input.subject,
      text: input.text,
    });
  }

  await emailOutboxRepository.create({
    id: uuid(),
    userId: input.userId,
    to: input.to,
    subject: input.subject,
    body: input.text,
    sentAt: new Date().toISOString(),
    mocked,
  });

  logger.info({ to: input.to, subject: input.subject, mocked }, mocked ? "Email mocked (MOCK_EMAIL=true)" : "Email sent");
}
