import "server-only";

import { TLS_CERTIFICATE_ERROR } from "@/constants";
import { env } from "@/libs/Env";
import type { TMailMessage } from "@/types";
import { createTransport } from "nodemailer";

export function isMailConfigured() {
  return Boolean(env.SMTP_HOST);
}

function getAuth() {
  return env.SMTP_USER && env.SMTP_PASS ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : null;
}

export async function sendMail({ subject, text, replyTo }: TMailMessage) {
  const auth = getAuth();
  const transport = createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    ...(auth ? { auth } : {}),
  });
  const info = await transport.sendMail({
    from: env.FEEDBACK_FROM,
    to: env.FEEDBACK_TO,
    subject,
    text,
    ...(replyTo ? { replyTo } : {}),
  });
  if (info.rejected.length > 0 || info.accepted.length === 0) {
    throw new Error(`the mail server rejected ${info.rejected.length} recipient(s)`);
  }
  return info.messageId;
}

export function describeMailError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  const code =
    typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  const detail = code ? `${code}: ${message}` : message;
  return TLS_CERTIFICATE_ERROR.test(detail)
    ? `the mail server's TLS certificate failed verification (${detail}); verification stays on, fix the server's certificate`
    : detail;
}
