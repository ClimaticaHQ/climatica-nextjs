"use client";

import { FeedbackForm } from "@/components/feedback";
import { PageHeader } from "@/components/PageHeader";
import { FEEDBACK_EMAIL } from "@/constants";
import { useFeedbackPage } from "@/hooks/pages/useFeedbackPage";
import { useTranslations } from "next-intl";
import { INFO_CLASSES as C } from "../info.constant";
import type { TFeedbackPageProps } from "../info.type";

export function FeedbackPage({ isAvailable }: TFeedbackPageProps) {
  const t = useTranslations("info");
  const page = useFeedbackPage();

  return (
    <>
      <PageHeader title={t("pages.feedback.title")} description={t("pages.feedback.description")} />
      <div className={C.COLUMN}>
        {isAvailable ? (
          <FeedbackForm page={page} />
        ) : (
          <p className={C.TEXT} role="status">
            {t.rich("feedback.unavailable", {
              email: FEEDBACK_EMAIL,
              link: (chunks) => (
                <a href={`mailto:${FEEDBACK_EMAIL}`} className={C.LINK}>
                  {chunks}
                </a>
              ),
            })}
          </p>
        )}
      </div>
    </>
  );
}
