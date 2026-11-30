"use client";

import { EFeedbackType } from "@/enums";
import { FeedbackService } from "@/libs/services/feedbackService";
import type { TFeedbackFieldErrors, TFeedbackFormArgs } from "@/types";
import {
  buildFeedbackRequest,
  describeFeedbackFailure,
  getFeedbackFieldErrors,
  stripQuery,
} from "@/utils/feedback.util";
import { parseLocale } from "@/utils/locale.util";
import { useMutation } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useTechnicalDetails } from "../ui/useTechnicalDetails";

export function useFeedbackForm({ initialType, from }: TFeedbackFormArgs) {
  const locale = parseLocale(useLocale());
  const [type, setType] = useState<EFeedbackType>(initialType);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [hasTriedToSend, setHasTriedToSend] = useState(false);
  const [isDetailsAttached, setIsDetailsAttached] = useState(true);
  const [isFullPath, setIsFullPath] = useState(false);
  const [isDetailsShown, setIsDetailsShown] = useState(false);
  const shownAtRef = useRef(0);
  const details = useTechnicalDetails({ from, isFullPath });
  const isBug = type === EFeedbackType.BUG;
  const mutation = useMutation({ mutationFn: FeedbackService.send });
  const failure = mutation.isError ? describeFeedbackFailure(mutation.error) : null;
  const serverErrors: TFeedbackFieldErrors = Object.fromEntries(
    (failure?.fields ?? []).map((field) => [field, "invalid"]),
  );
  const fieldErrors = getFeedbackFieldErrors({ message, email });

  useEffect(() => {
    shownAtRef.current = Date.now();
  }, []);

  function send() {
    setHasTriedToSend(true);
    if (Object.keys(fieldErrors).length > 0 || mutation.isPending) return;
    mutation.mutate(
      buildFeedbackRequest({
        type,
        message,
        email,
        details: isBug && isDetailsAttached ? details : null,
        locale,
        fillTimeMs: Date.now() - shownAtRef.current,
        honeypot,
      }),
    );
  }

  function sendAnother() {
    mutation.reset();
    setMessage("");
    setHasTriedToSend(false);
    shownAtRef.current = Date.now();
  }

  return {
    type,
    setType,
    message,
    setMessage,
    email,
    setEmail,
    honeypot,
    setHoneypot,
    isBug,
    details,
    isDetailsAttached,
    toggleDetails: () => setIsDetailsAttached((isOn) => !isOn),
    isDetailsShown,
    toggleDetailsShown: () => setIsDetailsShown((isShown) => !isShown),
    hasQuery: from !== null && from !== stripQuery(from),
    isFullPath,
    toggleFullPath: () => setIsFullPath((isOn) => !isOn),
    fieldErrors: { ...serverErrors, ...(hasTriedToSend ? fieldErrors : {}) },
    isSending: mutation.isPending,
    isSent: mutation.isSuccess,
    failure,
    send,
    sendAnother,
  };
}
