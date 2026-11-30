import type { useFeedbackPage } from "@/hooks/pages/useFeedbackPage";

export type TFeedbackPage = ReturnType<typeof useFeedbackPage>;

export type TFeedbackFormProps = { page: TFeedbackPage };

export type TTechnicalDetailsBlockProps = Pick<
  TFeedbackPage,
  | "details"
  | "isDetailsAttached"
  | "toggleDetails"
  | "isDetailsShown"
  | "toggleDetailsShown"
  | "hasQuery"
  | "isFullPath"
  | "toggleFullPath"
>;
