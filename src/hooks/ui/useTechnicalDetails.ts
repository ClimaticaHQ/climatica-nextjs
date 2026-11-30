"use client";

import { GLOBAL_CONFIG } from "@/libs/GlobalConfig";
import type { TTechnicalDetails, TTechnicalDetailsArgs } from "@/types";
import {
  describeUserAgent,
  readNothing,
  readUserAgent,
  readViewportSize,
  stripQuery,
  subscribeToNothing,
  subscribeToResize,
} from "@/utils/feedback.util";
import { parseLocale } from "@/utils/locale.util";
import { useLocale } from "next-intl";
import { useSyncExternalStore } from "react";

export function useTechnicalDetails({
  from,
  isFullPath,
}: TTechnicalDetailsArgs): TTechnicalDetails | null {
  const locale = useLocale();
  const viewport = useSyncExternalStore(subscribeToResize, readViewportSize, readNothing);
  const userAgent = useSyncExternalStore(subscribeToNothing, readUserAgent, readNothing);
  if (viewport === null || userAgent === null) return null;

  return {
    path: from === null ? null : isFullPath ? from : stripQuery(from),
    appVersion: GLOBAL_CONFIG.appVersion,
    language: parseLocale(locale),
    ...describeUserAgent(userAgent),
    viewport,
  };
}
