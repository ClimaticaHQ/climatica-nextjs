import { INFO_CLASSES as INFO } from "@/components/info/info.constant";
import { BugIcon, LightbulbIcon, MessageIcon } from "@/components/svg";
import { BUTTON_BLOCK_CLASS } from "@/components/UI/Button/Button.constant";
import { TEXT_FIELD_CLASSES } from "@/components/UI/TextField/TextField.constant";
import {
  EXTERNAL_LINK_CLASS,
  EXTERNAL_LINK_TARGET_CLASS,
} from "@/components/UI/ExternalLink/ExternalLink.constant";
import { FOCUS_RING_CLASS } from "@/constants";
import { EFeedbackType } from "@/enums";

const SMALL_TEXT = "text-[length:var(--font-sm)]";

export const FEEDBACK_CLASSES = {
  FORM: `flex w-full flex-col gap-6 ${INFO.BODY}`,
  MESSAGE: "flex flex-col gap-3",
  TYPE: TEXT_FIELD_CLASSES.ROOT,
  QUESTION: TEXT_FIELD_CLASSES.LABEL,
  DETAILS: "rounded-[var(--radius-md)] border border-[var(--color-border)]",
  DETAILS_ROW: "flex min-h-target items-center justify-between gap-4 px-4 py-1",
  DETAILS_SWITCH: "min-w-0",
  DETAILS_TOGGLE: `${FOCUS_RING_CLASS} touch-target inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius-xs)] font-medium text-[var(--color-primary)] ${SMALL_TEXT}`,
  DETAILS_BODY: "flex flex-col gap-3 px-4 pt-1 pb-4",
  DETAILS_INTRO: `${SMALL_TEXT} text-[var(--color-text-secondary)]`,
  DETAIL_LIST: `m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 ${SMALL_TEXT}`,
  DETAIL_TERM: "text-[var(--color-text-secondary)]",
  DETAIL_VALUE: "m-0 break-words text-[var(--color-text)]",
  SUBMIT: "flex flex-col gap-3",
  SEND: `${BUTTON_BLOCK_CLASS} inline-flex min-h-target items-center justify-center gap-2`,
  NOTE: "text-center text-[length:var(--font-sm)] text-[var(--color-text-secondary)]",
  LINK: `${EXTERNAL_LINK_CLASS} ${EXTERNAL_LINK_TARGET_CLASS}`,
  SENT: `flex w-full flex-col items-center gap-4 text-center ${INFO.BODY}`,
  SENT_TEXT: "font-medium text-[var(--color-text)]",
  SENT_BUTTON: "inline-flex min-h-target min-w-32 items-center justify-center px-6",
  HONEYPOT: "sr-only",
  DETAIL_ROW: "contents",
  REPORT_LINK: `${EXTERNAL_LINK_CLASS} ${EXTERNAL_LINK_TARGET_CLASS} ${SMALL_TEXT}`,
} as const;

export const FEEDBACK_TYPE_ICONS = {
  [EFeedbackType.FEEDBACK]: MessageIcon,
  [EFeedbackType.SUGGESTION]: LightbulbIcon,
  [EFeedbackType.BUG]: BugIcon,
} as const;

export const FEEDBACK_NOTE_SEPARATOR = " · ";
