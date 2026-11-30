import {
  BROWSER_RULES,
  CONTROL_CHARACTERS,
  FEEDBACK_CONNECTION_ERROR_KEY,
  FEEDBACK_DEFAULT_ERROR_KEY,
  FEEDBACK_DETAIL_JOINER,
  FEEDBACK_DETAIL_KEYS,
  FEEDBACK_DETAIL_ROWS,
  FEEDBACK_FAILURE_RULES,
  FEEDBACK_FIELDS,
  FEEDBACK_RATE_LIMITED_KEYS,
  FEEDBACK_LIMITS,
  FEEDBACK_MAIL_LABELS as L,
  FEEDBACK_MESSAGE_ERRORS,
  FEEDBACK_PATH_BASE,
  FEEDBACK_SEARCH_PARAMS,
  FEEDBACK_TYPES,
  OS_RULES,
  ROUTES,
  TIME,
  USER_AGENT_UNKNOWN,
  VIEWPORT_SEPARATOR,
} from "@/constants";
import type { EFeedbackType } from "@/enums";
import { isAxiosError } from "axios";
import { z as zod } from "zod";
import type {
  TBuildFeedbackRequestArgs,
  TFeedbackErrorBody,
  TFeedbackFailure,
  TFeedbackFieldErrors,
  TFeedbackFields,
  TFeedbackHrefArgs,
  TFeedbackRequest,
  TTechnicalDetailRow,
  TTechnicalDetails,
  TUserAgentSummary,
} from "@/types";

export function isSafeRelativePath(value: string) {
  if (value.length > FEEDBACK_LIMITS.FROM_MAX || !value.startsWith("/")) return false;
  if (value.startsWith("//") || value.includes("\\")) return false;
  if (value.replace(CONTROL_CHARACTERS, "") !== value) return false;
  return (
    URL.canParse(value, FEEDBACK_PATH_BASE) &&
    new URL(value, FEEDBACK_PATH_BASE).origin === FEEDBACK_PATH_BASE
  );
}

export function parseFeedbackFrom(value: string | null) {
  return value !== null && isSafeRelativePath(value) ? value : null;
}

export function stripQuery(path: string) {
  return new URL(path, FEEDBACK_PATH_BASE).pathname;
}

export function parseFeedbackType(value: string | null): EFeedbackType | null {
  return FEEDBACK_TYPES.find((type) => type === value) ?? null;
}

export function getFeedbackHref({ type, from }: TFeedbackHrefArgs = {}) {
  const params = new URLSearchParams();
  if (type !== undefined) params.set(FEEDBACK_SEARCH_PARAMS.TYPE, type);
  if (from !== undefined) params.set(FEEDBACK_SEARCH_PARAMS.FROM, from);
  const query = params.toString();
  return query === "" ? ROUTES.ABOUT_FEEDBACK : `${ROUTES.ABOUT_FEEDBACK}?${query}`;
}

export function describeUserAgent(userAgent: string): TUserAgentSummary {
  const browser = BROWSER_RULES.map(({ name, pattern }) => ({
    name,
    match: pattern.exec(userAgent),
  })).find(({ match }) => match !== null);
  const os = OS_RULES.find(({ pattern }) => pattern.test(userAgent));
  return {
    browser: browser ? `${browser.name} ${browser.match?.[1] ?? ""}`.trim() : USER_AGENT_UNKNOWN,
    os: os?.name ?? USER_AGENT_UNKNOWN,
  };
}

export function toSingleLine(text: string) {
  return text.replace(CONTROL_CHARACTERS, " ").replace(/\s+/g, " ").trim();
}

export function buildFeedbackSubject({
  type,
  message,
}: Pick<TFeedbackRequest, "type" | "message">) {
  const line = toSingleLine(message);
  const snippet =
    line.length > FEEDBACK_LIMITS.SUBJECT_SNIPPET
      ? `${line.slice(0, FEEDBACK_LIMITS.SUBJECT_SNIPPET).trimEnd()}…`
      : line;
  return `${L.SUBJECT_PREFIX} ${L.TYPES[type]}: ${snippet}`;
}

function formatDetails(details: TTechnicalDetails) {
  return FEEDBACK_DETAIL_KEYS.map(
    (key) => `${L.DETAIL[key]}: ${details[key] ?? L.NOT_PROVIDED}`,
  ).join("\n");
}

export function getTechnicalDetailRows(details: TTechnicalDetails | null): TTechnicalDetailRow[] {
  if (details === null) return [];
  return FEEDBACK_DETAIL_ROWS.map(({ key, fields }) => ({
    key,
    value: fields
      .map((field) => details[field])
      .filter((value) => value !== null && value !== "" && value !== USER_AGENT_UNKNOWN)
      .join(FEEDBACK_DETAIL_JOINER),
  })).filter(({ value }) => value !== "");
}

export function buildFeedbackBody({ type, message, email, details, locale }: TFeedbackRequest) {
  const head = [
    `${L.TYPE}: ${L.TYPES[type]}`,
    `${L.LOCALE}: ${locale}`,
    `${L.EMAIL}: ${email ?? L.NOT_PROVIDED}`,
  ].join("\n");
  const parts = [head, `${L.MESSAGE}:\n${message}`];
  if (details !== undefined) parts.push(`${L.DETAILS}:\n${formatDetails(details)}`);
  return `${parts.join("\n\n")}\n`;
}

export function getFeedbackFieldErrors({ message, email }: TFeedbackFields): TFeedbackFieldErrors {
  const messageError = FEEDBACK_MESSAGE_ERRORS.find(({ isMatch }) =>
    isMatch(message.trim().length),
  );
  const trimmedEmail = email.trim();
  const isEmailInvalid = trimmedEmail !== "" && !zod.email().safeParse(trimmedEmail).success;
  return {
    ...(messageError ? { message: messageError.key } : {}),
    ...(isEmailInvalid ? { email: "invalid" } : {}),
  };
}

export function buildFeedbackRequest({
  type,
  message,
  email,
  details,
  locale,
  fillTimeMs,
  honeypot,
}: TBuildFeedbackRequestArgs): TFeedbackRequest {
  const trimmedEmail = email.trim();
  return {
    type,
    message: message.trim(),
    locale,
    fillTimeMs,
    website: honeypot,
    ...(trimmedEmail === "" ? {} : { email: trimmedEmail }),
    ...(details === null ? {} : { details }),
  };
}

export function subscribeToResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

export function subscribeToNothing() {
  return () => {};
}

export function readViewportSize() {
  return `${window.innerWidth}${VIEWPORT_SEPARATOR}${window.innerHeight}`;
}

export function readUserAgent() {
  return navigator.userAgent;
}

export function readNothing() {
  return null;
}

function readErrorBody(data: unknown): TFeedbackErrorBody {
  if (typeof data !== "object" || data === null) return { error: null, fields: [] };
  const error = "error" in data && typeof data.error === "string" ? data.error : null;
  const listed: unknown[] = "fields" in data && Array.isArray(data.fields) ? data.fields : [];
  const fields = FEEDBACK_FIELDS.filter((field) => listed.includes(field));
  return { error, fields };
}

export function describeFeedbackFailure(error: unknown): TFeedbackFailure {
  if (!isAxiosError(error)) return { key: FEEDBACK_DEFAULT_ERROR_KEY, fields: [] };
  const response = error.response;
  if (response === undefined) return { key: FEEDBACK_CONNECTION_ERROR_KEY, fields: [] };
  const body = readErrorBody(response.data);
  const retryAfter = Number(response.headers["retry-after"]);
  const minutes =
    Number.isFinite(retryAfter) && retryAfter > 0
      ? Math.ceil(retryAfter / TIME.IN_SECONDS.MINUTE)
      : null;
  const rule = FEEDBACK_FAILURE_RULES.find(
    ({ status, error: message }) =>
      status === response.status && (message === undefined || message === body.error),
  );
  if (rule?.key === FEEDBACK_RATE_LIMITED_KEYS.LATER && minutes !== null) {
    return { key: FEEDBACK_RATE_LIMITED_KEYS.IN, values: { minutes }, fields: [] };
  }
  return { key: rule?.key ?? FEEDBACK_DEFAULT_ERROR_KEY, fields: body.fields };
}
