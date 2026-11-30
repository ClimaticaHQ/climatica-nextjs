import { EFeedbackOutcome, EFeedbackType } from "@/enums";
import { API_ERRORS } from "./api";
import { TOO_MANY_REQUESTS_STATUS } from "./apiError.constant";
import { PROJECT_INFO } from "./project.constant";
import { TIME } from "./time.constant";

export const FEEDBACK_EMAIL = "climatica@gsic.uva.es";

export const FEEDBACK_API_PATH = "/api/feedback";

export const FEEDBACK_ISSUES_URL = `${PROJECT_INFO.repositoryUrl}/issues`;

export const FEEDBACK_TYPES = [
  EFeedbackType.FEEDBACK,
  EFeedbackType.SUGGESTION,
  EFeedbackType.BUG,
] as const;

export const FEEDBACK_LIMITS = {
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 5000,
  EMAIL_MAX: 254,
  FROM_MAX: 200,
  DETAIL_MAX: 120,
  MIN_FILL_MS: 3 * TIME.IN_MILLISECONDS.SECOND,
  SUBJECT_SNIPPET: 60,
} as const;

export const FEEDBACK_RATE_LIMIT = {
  ENDPOINT: "feedback",
  DEFAULT_MAX: 5,
  WINDOW_SECONDS: TIME.IN_SECONDS.HOUR,
} as const;

export const FEEDBACK_FIELDS = ["message", "email"] as const;

export const FEEDBACK_LOG_LEVELS = {
  [EFeedbackOutcome.SENT]: "info",
  [EFeedbackOutcome.HONEYPOT]: "info",
  [EFeedbackOutcome.TOO_FAST]: "info",
  [EFeedbackOutcome.RATE_LIMITED]: "info",
  [EFeedbackOutcome.INVALID]: "info",
  [EFeedbackOutcome.UNAVAILABLE]: "info",
  [EFeedbackOutcome.TRANSPORT_ERROR]: "error",
} as const satisfies Record<EFeedbackOutcome, "info" | "error">;

export const FEEDBACK_SEARCH_PARAMS = { TYPE: "type", FROM: "from" } as const;

export const FEEDBACK_SMTP_DEFAULT_PORT = 25;

// * the team reads the mail in English, whatever the sender's language
export const FEEDBACK_MAIL_LABELS = {
  SUBJECT_PREFIX: "[Climatica]",
  TYPES: {
    [EFeedbackType.FEEDBACK]: "Feedback",
    [EFeedbackType.SUGGESTION]: "Suggestion",
    [EFeedbackType.BUG]: "Bug report",
  } satisfies Record<EFeedbackType, string>,
  TYPE: "Type",
  LOCALE: "Locale",
  EMAIL: "Email",
  NOT_PROVIDED: "not provided",
  MESSAGE: "Message",
  DETAILS: "Technical details",
  DETAIL: {
    path: "Page",
    appVersion: "App version",
    language: "Interface language",
    browser: "Browser",
    os: "OS",
    viewport: "Viewport",
  },
} as const;

export const FEEDBACK_DETAIL_KEYS = [
  "path",
  "appVersion",
  "language",
  "browser",
  "os",
  "viewport",
] as const;

export const FEEDBACK_DETAIL_ROWS = [
  { key: "path", fields: ["path"] },
  { key: "appVersion", fields: ["appVersion"] },
  { key: "language", fields: ["language"] },
  { key: "browserAndOs", fields: ["browser", "os"] },
  { key: "viewport", fields: ["viewport"] },
] as const;

export const FEEDBACK_DETAIL_JOINER = ", ";

export const USER_AGENT_UNKNOWN = "Unknown";

export const BROWSER_RULES = [
  { name: "Edge", pattern: /Edg(?:A|iOS)?\/(\d+)/ },
  { name: "Opera", pattern: /OPR\/(\d+)/ },
  { name: "Samsung Internet", pattern: /SamsungBrowser\/(\d+)/ },
  { name: "Firefox", pattern: /(?:Firefox|FxiOS)\/(\d+)/ },
  { name: "Chrome", pattern: /(?:Chrome|CriOS)\/(\d+)/ },
  { name: "Safari", pattern: /Version\/(\d+)[\d.]*.*Safari/ },
] as const;

export const OS_RULES = [
  { name: "iOS", pattern: /iPhone|iPad|iPod/ },
  { name: "Android", pattern: /Android/ },
  { name: "Windows", pattern: /Windows/ },
  { name: "ChromeOS", pattern: /CrOS/ },
  { name: "macOS", pattern: /Macintosh|Mac OS X/ },
  { name: "Linux", pattern: /Linux/ },
] as const;

// * resolves a relative path on its own: any other origin after parsing means a host slipped in
export const FEEDBACK_PATH_BASE = "http://path.invalid";

export const VIEWPORT_SEPARATOR = "×";

// * C0 and C1 control characters, line breaks included
export const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g;

export const TLS_CERTIFICATE_ERROR = /certificate|self[- ]signed|CERT_|UNABLE_TO_(?:GET|VERIFY)/i;

export const FEEDBACK_MESSAGE_ERRORS = [
  { isMatch: (length: number) => length < FEEDBACK_LIMITS.MESSAGE_MIN, key: "tooShort" },
  { isMatch: (length: number) => length > FEEDBACK_LIMITS.MESSAGE_MAX, key: "tooLong" },
] as const;

export const FEEDBACK_DEFAULT_ERROR_KEY = "info.feedback.error";

export const FEEDBACK_CONNECTION_ERROR_KEY = "errors.connection";

export const FEEDBACK_RATE_LIMITED_KEYS = {
  LATER: "info.feedback.rateLimited",
  IN: "info.feedback.rateLimitedIn",
} as const;

export const FEEDBACK_FAILURE_RULES = [
  { status: 400, error: API_ERRORS.FEEDBACK_TOO_FAST.message, key: "info.feedback.tooFast" },
  { status: 400, error: API_ERRORS.FEEDBACK_INVALID.message, key: "info.feedback.invalid" },
  { status: TOO_MANY_REQUESTS_STATUS, error: undefined, key: FEEDBACK_RATE_LIMITED_KEYS.LATER },
] as const;
