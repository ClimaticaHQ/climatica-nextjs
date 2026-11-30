import {
  API_ERRORS,
  FEEDBACK_FIELDS,
  FEEDBACK_LIMITS,
  FEEDBACK_LOG_LEVELS,
  FEEDBACK_RATE_LIMIT as R,
} from "@/constants";
import { EFeedbackOutcome } from "@/enums";
import { env } from "@/libs/Env";
import { logger } from "@/libs/Logger";
import { describeMailError, isMailConfigured, sendMail } from "@/libs/mail";
import { checkRateLimit, hashClientIp } from "@/libs/redis";
import type { TFeedbackRequest } from "@/types";
import {
  apiErrorResponse,
  buildFeedbackBody,
  buildFeedbackSubject,
  getClientIp,
  rateLimitResponse,
} from "@/utils";
import { feedbackRequestSchema } from "@/validators/feedback.validator";
import { NextResponse, type NextRequest } from "next/server";
import type { z as zod } from "zod";

export const runtime = "nodejs";

function finish(outcome: EFeedbackOutcome, response: NextResponse, detail = "") {
  logger[FEEDBACK_LOG_LEVELS[outcome]](`[Feedback] ${outcome}${detail ? ` ${detail}` : ""}`);
  return response;
}

function invalidResponse(error: zod.ZodError) {
  const paths = error.issues.map(({ path }) => path[0]);
  const fields = FEEDBACK_FIELDS.filter((field) => paths.includes(field));
  const { status, message } = API_ERRORS.FEEDBACK_INVALID;
  return NextResponse.json({ error: message, fields }, { status });
}

async function deliver(feedback: TFeedbackRequest) {
  try {
    const messageId = await sendMail({
      subject: buildFeedbackSubject(feedback),
      text: buildFeedbackBody(feedback),
      replyTo: feedback.email,
    });
    return finish(EFeedbackOutcome.SENT, NextResponse.json({ ok: true }), `id=${messageId}`);
  } catch (error) {
    return finish(
      EFeedbackOutcome.TRANSPORT_ERROR,
      apiErrorResponse(API_ERRORS.FEEDBACK_NOT_SENT),
      describeMailError(error),
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isMailConfigured()) {
    return finish(EFeedbackOutcome.UNAVAILABLE, apiErrorResponse(API_ERRORS.FEEDBACK_UNAVAILABLE));
  }
  const parsed = feedbackRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return finish(EFeedbackOutcome.INVALID, invalidResponse(parsed.error));
  const feedback = parsed.data;

  // * bots fill every field: the only rejection answered as a success, so they learn nothing
  if (feedback.website) return finish(EFeedbackOutcome.HONEYPOT, NextResponse.json({ ok: true }));
  if (feedback.fillTimeMs < FEEDBACK_LIMITS.MIN_FILL_MS) {
    return finish(EFeedbackOutcome.TOO_FAST, apiErrorResponse(API_ERRORS.FEEDBACK_TOO_FAST));
  }
  const ip = hashClientIp(getClientIp(request));
  const limit = await checkRateLimit(ip, R.ENDPOINT, env.FEEDBACK_RATE_LIMIT, R.WINDOW_SECONDS);
  if (!limit.allowed) return finish(EFeedbackOutcome.RATE_LIMITED, rateLimitResponse(limit));
  return deliver(feedback);
}
