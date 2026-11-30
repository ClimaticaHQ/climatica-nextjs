import type { FEEDBACK_DETAIL_ROWS, FEEDBACK_FIELDS } from "@/constants";
import type { EFeedbackType } from "@/enums";
import type {
  feedbackRequestSchema,
  technicalDetailsSchema,
} from "@/validators/feedback.validator";
import type { z } from "zod";

export type TFeedbackRequest = z.infer<typeof feedbackRequestSchema>;

export type TTechnicalDetails = z.infer<typeof technicalDetailsSchema>;

export type TFeedbackHrefArgs = { type?: EFeedbackType; from?: string };

export type TUserAgentSummary = { browser: string; os: string };

export type TFeedbackFields = { message: string; email: string };

export type TFeedbackFieldErrors = {
  message?: "tooShort" | "tooLong" | "invalid";
  email?: "invalid";
};

export type TBuildFeedbackRequestArgs = TFeedbackFields & {
  type: EFeedbackType;
  details: TTechnicalDetails | null;
  locale: TFeedbackRequest["locale"];
  fillTimeMs: number;
  honeypot: string;
};

export type TTechnicalDetailsArgs = { from: string | null; isFullPath: boolean };

export type TFeedbackFormArgs = {
  initialType: EFeedbackType;
  from: string | null;
};

export type TFeedbackField = (typeof FEEDBACK_FIELDS)[number];

export type TFeedbackErrorBody = { error: string | null; fields: TFeedbackField[] };

export type TFeedbackFailure = {
  key: string;
  values?: { minutes: number };
  fields: TFeedbackField[];
};

export type TTechnicalDetailRow = {
  key: (typeof FEEDBACK_DETAIL_ROWS)[number]["key"];
  value: string;
};
