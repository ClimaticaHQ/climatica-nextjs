import { createEnv } from "@t3-oss/env-nextjs";
import {
  FEEDBACK_EMAIL,
  FEEDBACK_RATE_LIMIT,
  FEEDBACK_SMTP_DEFAULT_PORT,
} from "@/constants/feedback.constant";
import { gaIdSchema } from "@/validators/env.validator";
import { z as zod } from "zod";

export const env = createEnv({
  server: {
    PORT: zod.string().default("3000"),
    NODE_ENV: zod.enum(["development", "production", "test"]).default("development"),
    WORLDCLIM_API_KEY: zod.string().min(1),
    REDIS_URL: zod.string().default("redis://localhost:6379"),
    SOLR_URL: zod.string().default("http://localhost:8983"),
    // * unset: the feedback form shows its mailto fallback and its route answers 503
    SMTP_HOST: zod.string().optional(),
    SMTP_PORT: zod.coerce.number().int().positive().default(FEEDBACK_SMTP_DEFAULT_PORT),
    // * false: a plain connection, upgraded with STARTTLS when the server offers it
    SMTP_SECURE: zod.stringbool().default(false),
    SMTP_USER: zod.string().optional(),
    SMTP_PASS: zod.string().optional(),
    FEEDBACK_FROM: zod.email().default(FEEDBACK_EMAIL),
    FEEDBACK_TO: zod.email().default(FEEDBACK_EMAIL),
    FEEDBACK_RATE_LIMIT: zod.coerce
      .number()
      .int()
      .positive()
      .default(FEEDBACK_RATE_LIMIT.DEFAULT_MAX),
  },
  client: {
    NEXT_PUBLIC_SITE_URL: zod.url().default("https://climatica.gsic.uva.es"),
    // * set by next.config from package.json; empty outside a Next build (unit tests)
    NEXT_PUBLIC_APP_VERSION: zod.string().default(""),
    // * inlined at build time: empty unless `next build` finds it (.env.production)
    NEXT_PUBLIC_GA_ID: gaIdSchema,
  },
  runtimeEnv: {
    PORT: process.env["PORT"],
    NODE_ENV: process.env["NODE_ENV"],
    WORLDCLIM_API_KEY: process.env["WORLDCLIM_API_KEY"],
    REDIS_URL: process.env["REDIS_URL"],
    SOLR_URL: process.env["SOLR_URL"],
    SMTP_HOST: process.env["SMTP_HOST"],
    SMTP_PORT: process.env["SMTP_PORT"],
    SMTP_SECURE: process.env["SMTP_SECURE"],
    SMTP_USER: process.env["SMTP_USER"],
    SMTP_PASS: process.env["SMTP_PASS"],
    FEEDBACK_FROM: process.env["FEEDBACK_FROM"],
    FEEDBACK_TO: process.env["FEEDBACK_TO"],
    FEEDBACK_RATE_LIMIT: process.env["FEEDBACK_RATE_LIMIT"],
    NEXT_PUBLIC_SITE_URL: process.env["NEXT_PUBLIC_SITE_URL"],
    NEXT_PUBLIC_APP_VERSION: process.env["NEXT_PUBLIC_APP_VERSION"],
    NEXT_PUBLIC_GA_ID: process.env["NEXT_PUBLIC_GA_ID"],
  },
});
