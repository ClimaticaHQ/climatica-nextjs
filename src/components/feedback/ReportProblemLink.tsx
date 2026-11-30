"use client";

import { EFeedbackType } from "@/enums";
import { getFeedbackHref } from "@/utils/feedback.util";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FEEDBACK_CLASSES as C } from "./feedback.constant";
import type { TProblemLinkProps, TReportProblemLinkProps } from "./feedback.type";

function ProblemLink({ from, className = C.REPORT_LINK }: TProblemLinkProps) {
  const t = useTranslations("errors");
  return (
    <Link href={getFeedbackHref({ type: EFeedbackType.BUG, from })} className={className}>
      {t("reportProblem")}
    </Link>
  );
}

function WithQuery(props: TReportProblemLinkProps) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  return <ProblemLink {...props} from={query === "" ? pathname : `${pathname}?${query}`} />;
}

export function ReportProblemLink(props: TReportProblemLinkProps) {
  const pathname = usePathname();
  return (
    <Suspense fallback={<ProblemLink {...props} from={pathname} />}>
      <WithQuery {...props} />
    </Suspense>
  );
}
