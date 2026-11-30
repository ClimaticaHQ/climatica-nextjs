"use client";

import { FEEDBACK_SEARCH_PARAMS, FEEDBACK_TYPES } from "@/constants";
import { EFeedbackType } from "@/enums";
import { parseFeedbackFrom, parseFeedbackType } from "@/utils/feedback.util";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useFeedbackForm } from "./useFeedbackForm";

export function useFeedbackPage() {
  const t = useTranslations("info.feedback");
  const searchParams = useSearchParams();
  const form = useFeedbackForm({
    initialType:
      parseFeedbackType(searchParams.get(FEEDBACK_SEARCH_PARAMS.TYPE)) ?? EFeedbackType.FEEDBACK,
    from: parseFeedbackFrom(searchParams.get(FEEDBACK_SEARCH_PARAMS.FROM)),
  });

  return {
    ...form,
    typeOptions: FEEDBACK_TYPES.map((value) => ({
      value,
      label: t(`types.${value}`),
      description: t(`typeDescriptions.${value}`),
    })),
    placeholder: t(`placeholders.${form.type}`),
  };
}
