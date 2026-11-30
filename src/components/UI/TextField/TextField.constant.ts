import { FORM_CONTROL_CLASSES } from "@/constants";

export const TEXT_FIELD_CLASSES = {
  ROOT: "flex flex-col gap-1.5",
  LABEL: "text-[var(--color-text)]",
  HINT: "font-normal text-[var(--color-text-secondary)]",
  INPUT: FORM_CONTROL_CLASSES.INPUT,
  TEXTAREA: FORM_CONTROL_CLASSES.TEXTAREA,
  INVALID: FORM_CONTROL_CLASSES.INVALID,
  ERROR: "text-[var(--color-error)]",
} as const;

export const TEXT_FIELD_DEFAULT_ROWS = 6;
