// @vitest-environment jsdom
import { FeedbackForm } from "@/components/feedback";
import type { TFeedbackPage } from "@/components/feedback/feedback.type";
import { CONNECTED_SEGMENTS_CLASSES as C } from "@/components/SegmentedControl/SegmentedControl.constant";
import { FEEDBACK_ISSUES_URL, FEEDBACK_TYPES } from "@/constants";
import { EFeedbackType } from "@/enums";
import messages from "@/i18n/locales/en.json";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(cleanup);

const text = messages.info.feedback;

function makePage(overrides: Partial<TFeedbackPage> = {}): TFeedbackPage {
  const type = overrides.type ?? EFeedbackType.FEEDBACK;
  return {
    type,
    setType: vi.fn(),
    message: "",
    setMessage: vi.fn(),
    email: "",
    setEmail: vi.fn(),
    honeypot: "",
    setHoneypot: vi.fn(),
    isBug: type === EFeedbackType.BUG,
    details: null,
    isDetailsAttached: false,
    toggleDetails: vi.fn(),
    isDetailsShown: false,
    toggleDetailsShown: vi.fn(),
    hasQuery: false,
    isFullPath: false,
    toggleFullPath: vi.fn(),
    fieldErrors: {},
    isSending: false,
    isSent: false,
    failure: null,
    send: vi.fn(),
    sendAnother: vi.fn(),
    typeOptions: FEEDBACK_TYPES.map((value) => ({
      value,
      label: text.types[value],
      description: text.typeDescriptions[value],
    })),
    placeholder: text.placeholders[type],
    ...overrides,
  };
}

function renderForm(overrides: Partial<TFeedbackPage> = {}) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <FeedbackForm page={makePage(overrides)} />
    </NextIntlClientProvider>,
  );
}

const note = (container: HTMLElement) => container.querySelector("[data-feedback-note]")!;

describe("FeedbackForm", () => {
  it("asks the question, labelling a connected group of three radio segments", () => {
    renderForm();
    const group = screen.getByRole("radiogroup", { name: text.typeLabel });
    expect(group.getAttribute("data-variant")).toBe("connected");
    const segments = within(group).getAllByRole("radio");
    expect(segments.map((segment) => segment.textContent)).toEqual(
      FEEDBACK_TYPES.map((value) => text.types[value]),
    );
    expect(segments.map((segment) => segment.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
      "false",
    ]);
    expect(segments.map((segment) => segment.tabIndex)).toEqual([0, -1, -1]);
  });

  it("keeps each segment's own icon, the selected one included, and no check", () => {
    renderForm({ type: EFeedbackType.SUGGESTION });
    const segments = screen.getAllByRole("radio");
    expect(segments.map((segment) => segment.querySelectorAll("svg").length)).toEqual([1, 1, 1]);
    expect(segments[1]!.className).toContain(C.SELECTED);
  });

  it("describes the selected type under the group", () => {
    renderForm({ type: EFeedbackType.BUG });
    const selected = screen.getByRole("radio", { name: text.types.bug });
    const description = document.getElementById(selected.getAttribute("aria-describedby")!);
    expect(description?.textContent).toBe(text.typeDescriptions.bug);
    expect(
      screen.getByRole("radio", { name: text.types.feedback }).hasAttribute("aria-describedby"),
    ).toBe(false);
  });

  it("moves the choice with the arrow keys", () => {
    const setType = vi.fn();
    renderForm({ setType });
    fireEvent.keyDown(screen.getByRole("radio", { name: text.types.feedback }), {
      key: "ArrowLeft",
    });
    expect(setType).toHaveBeenLastCalledWith(EFeedbackType.BUG);
  });

  it("labels the message and the email fields", () => {
    renderForm();
    expect(screen.getByLabelText(text.message).tagName).toBe("TEXTAREA");
    expect(screen.getByLabelText(new RegExp(`^${text.email}`)).getAttribute("type")).toBe("email");
  });

  it("ends with Send, its icon, then the privacy note without the GitHub link", () => {
    const { container } = renderForm();
    const send = screen.getByRole("button", { name: text.send });
    expect(send.getAttribute("type")).toBe("submit");
    expect(send.querySelector("svg")).not.toBeNull();
    expect(send.nextElementSibling).toBe(note(container));
    expect(note(container).textContent).toContain("used only to reply");
    expect(
      within(note(container) as HTMLElement).getByRole("link", { name: "Privacy" }),
    ).toBeTruthy();
    expect(screen.queryByRole("link", { name: /GitHub/ })).toBeNull();
  });

  it("adds the GitHub issues link to the note for a bug report", () => {
    const { container } = renderForm({ type: EFeedbackType.BUG });
    const link = within(note(container) as HTMLElement).getByRole("link", { name: /GitHub/ });
    expect(link.getAttribute("href")).toBe(FEEDBACK_ISSUES_URL);
    expect(screen.getByRole("checkbox", { name: text.attachDetails })).toBeTruthy();
  });

  const DETAILS = {
    path: null,
    appVersion: "2.0.0",
    language: "en",
    browser: "Chrome 153",
    os: "macOS",
    viewport: "1280×900",
  } as const;

  it("keeps the technical details shut by default, behind Show what's sent", () => {
    const { container } = renderForm({
      type: EFeedbackType.BUG,
      details: DETAILS,
      isDetailsAttached: true,
    });
    const toggle = screen.getByRole("button", { name: text.showDetails });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    const list = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(list.hasAttribute("inert")).toBe(true);
    expect(container.querySelector("[data-detail='path']")).toBeNull();
    expect(container.querySelector("[data-detail='browserAndOs']")?.textContent).toBe(
      "Chrome 153, macOS",
    );
  });

  it("opens the details with Hide to shut them, and asks the page to toggle", () => {
    const toggleDetailsShown = vi.fn();
    renderForm({
      type: EFeedbackType.BUG,
      details: DETAILS,
      isDetailsAttached: true,
      isDetailsShown: true,
      toggleDetailsShown,
    });
    const toggle = screen.getByRole("button", { name: text.hideDetails });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(
      document.getElementById(toggle.getAttribute("aria-controls")!)!.hasAttribute("inert"),
    ).toBe(false);
    fireEvent.click(toggle);
    expect(toggleDetailsShown).toHaveBeenCalledOnce();
  });

  it("offers no Show what's sent while nothing is attached", () => {
    renderForm({ type: EFeedbackType.BUG, details: DETAILS, isDetailsAttached: false });
    expect(screen.queryByRole("button", { name: text.showDetails })).toBeNull();
  });

  it("shows an error right above Send and keeps the text", () => {
    renderForm({
      message: "The chart stays empty.",
      failure: { key: "info.feedback.tooFast", fields: [] },
    });
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe(text.tooFast);
    expect(alert.nextElementSibling).toBe(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByLabelText<HTMLTextAreaElement>(text.message).value).toBe(
      "The chart stays empty.",
    );
  });

  it("while sending, keeps Send disabled with a spinner", () => {
    renderForm({ isSending: true });
    const send = screen.getByRole("button", { name: text.sending });
    expect(send).toHaveProperty("disabled", true);
    expect(send.querySelector(".animate-spin")).not.toBeNull();
  });

  it("replaces the form with the thanks and Send another once sent", () => {
    const { container } = renderForm({ isSent: true });
    expect(container.querySelector("form")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain(text.sent);
    expect(screen.getByRole("button", { name: text.sendAnother })).toBeTruthy();
  });
});
