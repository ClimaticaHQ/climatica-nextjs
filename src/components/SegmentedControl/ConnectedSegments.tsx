import { SlidingIndicator } from "@/components/UI/SlidingIndicator";
import { SLIDING_INDICATOR_SELECTORS } from "@/constants";
import { ESlidingIndicatorAxis } from "@/enums";
import { useSlidingIndicator } from "@/hooks/ui/useSlidingIndicator";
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
  const { containerRef, indicator } = useSlidingIndicator<HTMLDivElement>({
    activeKey: value,
    activeSelector: SLIDING_INDICATOR_SELECTORS.RADIO,
  });
  const selectedIndex = options.findIndex((option) => option.value === value);
  const hasDescriptions = options.some((option) => option.description !== undefined);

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
    <div className={C.ROOT} data-animated={indicator?.isAnimated ?? false}>
      <div
        ref={containerRef}
        role="radiogroup"
        aria-label={labelledBy === undefined ? label : undefined}
        aria-labelledby={labelledBy}
        aria-disabled={isDisabled || undefined}
        data-variant="connected"
        className={C.TRACK}
        onKeyDown={handleKeyDown}
      >
        <SlidingIndicator
          indicator={indicator}
          axis={ESlidingIndicatorAxis.BOTH}
          className={C.INDICATOR}
          motionClass={C.INDICATOR_MOTION}
        />
        {options.map((option, index) => {
          const isSelected = option.value === value;
          const stateClass = isSelected
            ? `${C.SELECTED} ${indicator ? "" : C.SELECTED_STATIC}`
            : C.IDLE;
          return (
            <button
              key={option.value}
              ref={(segment) => {
                segments.current[index] = segment;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-describedby={
                isSelected && option.description !== undefined
                  ? `${descriptionId}-${option.value}`
                  : undefined
              }
              disabled={isDisabled}
              // * roving focus: Tab reaches the group once, on its selected segment
              tabIndex={isSelected || (selectedIndex < 0 && index === 0) ? 0 : -1}
              data-option={option.value}
              className={`${C.SEGMENT} ${stateClass}`}
              onClick={() => onChange(option.value)}
            >
              <span className={C.ICON}>{option.icon}</span>
              <span className={C.LABEL}>{option.label}</span>
            </button>
          );
        })}
      </div>
      {hasDescriptions && (
        <div className={C.DESCRIPTIONS} data-descriptions>
          {options.map((option) => (
            <p
              key={option.value}
              id={`${descriptionId}-${option.value}`}
              aria-hidden={option.value !== value}
              data-shown={option.value === value}
              className={C.DESCRIPTION}
            >
              {option.description}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
