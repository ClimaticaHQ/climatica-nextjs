import { FeedbackPage as FeedbackPageContent, InfoFooter } from "@/components/info";
import { ROUTES } from "@/constants";
import { isMailConfigured } from "@/libs/mail";
import { createInfoPageMetadata } from "@/utils";
import { connection } from "next/server";
import { Suspense } from "react";

export const generateMetadata = createInfoPageMetadata("feedback", ROUTES.ABOUT_FEEDBACK);

export default async function FeedbackPage() {
  // * rendered per request: SMTP_HOST is read at run time, not at build time
  await connection();
  return (
    <Suspense>
      <FeedbackPageContent isAvailable={isMailConfigured()} />
      <InfoFooter />
    </Suspense>
  );
}
