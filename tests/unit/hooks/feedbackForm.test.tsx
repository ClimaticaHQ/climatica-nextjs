// @vitest-environment jsdom
import { EFeedbackType } from "@/enums";
import { useFeedbackForm } from "@/hooks/pages/useFeedbackForm";
import messages from "@/i18n/locales/en.json";
import { FeedbackService } from "@/libs/services/feedbackService";
import { describeFeedbackFailure } from "@/utils/feedback.util";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, AxiosHeaders } from "axios";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const MESSAGE = "A message long enough to send.";
const START = new Date("2026-11-30T12:00:00Z");

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={new QueryClient()}>
      <NextIntlClientProvider locale="en" messages={messages}>
        {children}
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}

const sentFillTimes = () =>
  vi.mocked(FeedbackService.send).mock.calls.map(([body]) => body.fillTimeMs);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
  vi.spyOn(FeedbackService, "send").mockResolvedValue();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("the feedback form's fill time", () => {
  it("counts from when the form is shown, not from each keystroke, and restarts on Send another", async () => {
    const { result } = renderHook(
      () => useFeedbackForm({ initialType: EFeedbackType.FEEDBACK, from: null }),
      { wrapper },
    );
    vi.setSystemTime(START.getTime() + 2_000);
    act(() => result.current.setMessage("A message"));
    vi.setSystemTime(START.getTime() + 5_000);
    act(() => result.current.setMessage(MESSAGE));
    act(() => result.current.send());
    await waitFor(() => expect(result.current.isSent).toBe(true));

    act(() => result.current.sendAnother());
    vi.setSystemTime(START.getTime() + 6_000);
    act(() => result.current.setMessage(MESSAGE));
    act(() => result.current.send());
    await waitFor(() => expect(sentFillTimes()).toHaveLength(2));

    expect(sentFillTimes()).toEqual([5_000, 1_000]);
  });
});

const failure = (status: number, data: unknown, headers: Record<string, string> = {}) =>
  new AxiosError("failed", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    statusText: "",
    data,
    headers,
    config: { headers: new AxiosHeaders() },
  });

describe("what the form says for each failure", () => {
  it.each([
    [
      "too fast",
      failure(400, { error: "Sent too fast" }),
      { key: "info.feedback.tooFast", fields: [] },
    ],
    [
      "invalid fields",
      failure(400, { error: "Invalid feedback", fields: ["email", "nope"] }),
      { key: "info.feedback.invalid", fields: ["email"] },
    ],
    [
      "rate limited with a wait",
      failure(429, { error: "x" }, { "retry-after": "125" }),
      { key: "info.feedback.rateLimitedIn", values: { minutes: 3 }, fields: [] },
    ],
    ["rate limited", failure(429, {}), { key: "info.feedback.rateLimited", fields: [] }],
    ["a mail failure", failure(502, { error: "x" }), { key: "info.feedback.error", fields: [] }],
    ["no connection", new AxiosError("Network Error"), { key: "errors.connection", fields: [] }],
  ])("%s", (_, error, expected) => expect(describeFeedbackFailure(error)).toEqual(expected));
});
