import { CheckIcon } from "@/components/svg";
import { getRadioGroupIndex } from "@/utils";
import { useId, useRef, type KeyboardEvent } from "react";
import { CONNECTED_SEGMENTS_CLASSES as C } from "./SegmentedControl.constant";
import type { TSegmentedControlProps } from "./SegmentedControl.type";

export function ConnectedSegments<TValue extends string>({
  label,
  labelledBy,
  options,
  value,
  onChange,
  isDisabled = false,
}: TSegmentedControlProps<TValue>) {
  const descriptionId = useId();
  const segments = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const description = options[selectedIndex]?.description;

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next = getRadioGroupIndex({
      key: event.key,
      index: selectedIndex,
      count: options.length,
    });
    const option = next === null ? undefined : options[next];
    if (next === null || !option) return;
    event.preventDefault();
    onChange(option.value);
    segments.current[next]?.focus();
  }

  return (
    <div className={C.ROOT}>
      <div
        role="radiogroup"
        aria-label={labelledBy === undefined ? label : undefined}
        aria-labelledby={labelledBy}
        aria-disabled={isDisabled || undefined}
        data-variant="connected"
        className={C.TRACK}
        onKeyDown={handleKeyDown}
      >
        {options.map((option, index) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              ref={(segment) => {
                segments.current[index] = segment;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-describedby={isSelected && description !== undefined ? descriptionId : undefined}
              disabled={isDisabled}
              // * roving focus: Tab reaches the group once, on its selected segment
              tabIndex={isSelected || (selectedIndex < 0 && index === 0) ? 0 : -1}
              data-option={option.value}
              className={`${C.SEGMENT} ${isSelected ? C.SELECTED : C.IDLE}`}
              onClick={() => onChange(option.value)}
            >
              <span className={C.ICON} data-selected-icon={isSelected || undefined}>
                {isSelected ? <CheckIcon /> : option.icon}
              </span>
              <span className={C.LABEL}>{option.label}</span>
            </button>
          );
        })}
      </div>
      {description !== undefined && (
        <p id={descriptionId} className={C.DESCRIPTION}>
          {description}
        </p>
      )}
    </div>
  );
}
