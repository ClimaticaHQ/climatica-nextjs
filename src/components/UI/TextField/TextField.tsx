import { useId } from "react";
import { TEXT_FIELD_CLASSES as C, TEXT_FIELD_DEFAULT_ROWS } from "./TextField.constant";
import type { TTextFieldProps } from "./TextField.type";

export function TextField({
  label,
  value,
  onChange,
  hint,
  error,
  placeholder,
  isMultiline = false,
  isRequired = false,
  isDisabled = false,
  rows = TEXT_FIELD_DEFAULT_ROWS,
  maxLength,
  type = "text",
  autoComplete,
  name,
}: TTextFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const shared = {
    id,
    name,
    value,
    placeholder,
    maxLength,
    disabled: isDisabled,
    required: isRequired,
    "aria-invalid": error === undefined ? undefined : true,
    "aria-describedby": error === undefined ? undefined : errorId,
  };
  const invalid = error === undefined ? "" : ` ${C.INVALID}`;

  return (
    <div className={C.ROOT}>
      <label htmlFor={id} className={C.LABEL}>
        {label}
        {hint !== undefined && <span className={C.HINT}> {hint}</span>}
      </label>
      {isMultiline ? (
        <textarea
          {...shared}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
          className={`${C.TEXTAREA}${invalid}`}
        />
      ) : (
        <input
          {...shared}
          type={type}
          autoComplete={autoComplete}
          onChange={(event) => onChange(event.target.value)}
          className={`${C.INPUT}${invalid}`}
        />
      )}
      {error !== undefined && (
        <p id={errorId} className={C.ERROR}>
          {error}
        </p>
      )}
    </div>
  );
}
