import { FEEDBACK_LIMITS as F, VIEWPORT_SEPARATOR } from "@/constants";
import { EFeedbackType } from "@/enums";
import type { TLocale } from "@/types";
import { isSafeRelativePath } from "@/utils/feedback.util";
import { isSupportedLocale } from "@/utils/locale.util";
import { z as zod } from "zod";

const localeSchema = zod.custom<TLocale>(
  (value) => typeof value === "string" && isSupportedLocale(value),
);

export const technicalDetailsSchema = zod.strictObject({
  path: zod.string().refine(isSafeRelativePath).nullable(),
  appVersion: zod.string().max(F.DETAIL_MAX),
  language: localeSchema,
  browser: zod.string().max(F.DETAIL_MAX),
  os: zod.string().max(F.DETAIL_MAX),
  viewport: zod.string().regex(new RegExp(`^\\d{1,5}${VIEWPORT_SEPARATOR}\\d{1,5}$`)),
});

export const feedbackRequestSchema = zod.strictObject({
  type: zod.enum(EFeedbackType),
  message: zod.string().trim().min(F.MESSAGE_MIN).max(F.MESSAGE_MAX),
  email: zod.email().max(F.EMAIL_MAX).optional(),
  details: technicalDetailsSchema.optional(),
  locale: localeSchema,
  fillTimeMs: zod.number().int().nonnegative(),
  website: zod.string().max(F.FROM_MAX).optional(),
});
