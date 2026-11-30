import { SlidingIndicator } from "@/components/UI/SlidingIndicator";
import { SLIDING_INDICATOR_SELECTORS } from "@/constants";
import { ESegmentedSize, ESegmentedVariant, ESlidingIndicatorAxis } from "@/enums";
import { useSlidingIndicator } from "@/hooks/ui/useSlidingIndicator";
import { SEGMENTED_CONTROL_CLASSES as C } from "./SegmentedControl.constant";
import type { TSegmentedControlProps, TSegmentedRoomStyle } from "./SegmentedControl.type";
import { ConnectedSegments } from "./ConnectedSegments";
import { useSegmentLayout } from "./hooks/useSegmentLayout";

export function SegmentedControl<TValue extends string>(props: TSegmentedControlProps<TValue>) {
  if (props.variant === ESegmentedVariant.CONNECTED) return <ConnectedSegments {...props} />;
  return <TrackSegments {...props} />;
}

function TrackSegments<TValue extends string>({
  label,
  options,
  value,
  onChange,
  isDisabled = false,
  isFlat = false,
  isIconOnlyBelowSm = false,
  isLabelTruncated = false,
  size = ESegmentedSize.DEFAULT,
  ariaDescribedBy,
}: TSegmentedControlProps<TValue>) {
  const { containerRef: trackRef, indicator } = useSlidingIndicator<HTMLDivElement>({
    activeKey: value,
    activeSelector: SLIDING_INDICATOR_SELECTORS.SEGMENT,
  });
  const { isList, roomWidth } = useSegmentLayout(trackRef, !isIconOnlyBelowSm && !isLabelTruncated);
  const activeClass = isFlat ? C.ACTIVE_FLAT : C.ACTIVE;
  const trackClass = isIconOnlyBelowSm
    ? C.TRACK
    : `${C.TRACK_LABELLED} ${isLabelTruncated ? C.TRACK_TRUNCATED : ""}`;
  const labelShownClass = isLabelTruncated ? C.LABEL_TRUNCATED : C.LABEL_SHOWN;
  const labelClass = isIconOnlyBelowSm ? C.LABEL : labelShownClass;
  const roomStyle: TSegmentedRoomStyle = { "--segmented-room": `${roomWidth}px` };

  return (
    <div
      ref={trackRef}
      role="group"
      aria-label={label}
      aria-disabled={isDisabled || undefined}
      data-layout={isList ? "list" : "inline"}
      className={`${trackClass} ${isList ? C.TRACK_LIST : ""} ${isDisabled ? C.DISABLED : ""}`}
      style={isList ? roomStyle : undefined}
    >
      <SlidingIndicator
        indicator={indicator}
        axis={ESlidingIndicatorAxis.BOTH}
        className={`${C.INDICATOR} ${isFlat ? C.INDICATOR_FLAT : C.INDICATOR_RAISED} ${isList ? C.INDICATOR_LIST : ""}`}
        motionClass={C.INDICATOR_MOTION}
      />
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            disabled={isDisabled}
            aria-label={option.label}
            aria-describedby={ariaDescribedBy}
            title={option.label}
            onClick={() => onChange(option.value)}
            className={`${C.OPTION} ${C.SIZE[size]} ${isList ? C.OPTION_LIST : ""} ${isLabelTruncated ? C.OPTION_TRUNCATED : ""} ${isActive ? activeClass : C.INACTIVE}`}
          >
            {option.icon}
            <span className={labelClass}>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
