export enum EFeedbackType {
  FEEDBACK = "feedback",
  SUGGESTION = "suggestion",
  BUG = "bug",
}

export enum EFeedbackOutcome {
  SENT = "sent",
  HONEYPOT = "honeypot",
  TOO_FAST = "too fast",
  RATE_LIMITED = "rate limited",
  INVALID = "invalid",
  TRANSPORT_ERROR = "transport error",
  UNAVAILABLE = "unavailable",
}
