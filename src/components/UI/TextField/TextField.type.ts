import type { HTMLInputTypeAttribute } from "react";

export type TTextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string | undefined;
  error?: string | undefined;
  placeholder?: string | undefined;
  isMultiline?: boolean;
  isRequired?: boolean;
  isDisabled?: boolean;
  rows?: number;
  maxLength?: number;
  type?: HTMLInputTypeAttribute;
  autoComplete?: string;
  name?: string;
};
