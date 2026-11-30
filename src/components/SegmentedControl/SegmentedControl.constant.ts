import { FOCUS_RING_CLASS, FORM_CONTROL_CLASSES } from "@/constants";
import { ESegmentedSize } from "@/enums";

export const SEGMENTED_CONTROL_CLASSES = {
  TRACK:
    "relative inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-[var(--color-control-track)] p-0.5",
  TRACK_LABELLED:
    "relative inline-grid min-w-0 auto-cols-[minmax(0,1fr)] grid-flow-col gap-0.5 rounded-full bg-[var(--color-control-track)] p-0.5",
  TRACK_LIST:
    "max-sm:min-w-[var(--segmented-room)] max-sm:grid-flow-row max-sm:auto-rows-auto max-sm:rounded-[var(--radius-md)]",
  INDICATOR: "pointer-events-none absolute top-0 left-0 rounded-full",
  INDICATOR_MOTION: "segmented-indicator",
  INDICATOR_RAISED: "bg-[var(--color-control-active)] shadow-[var(--shadow-sm)]",
  INDICATOR_FLAT: "border border-[var(--color-border)] bg-[var(--color-surface)]",
  INDICATOR_LIST: "max-sm:rounded-[var(--radius-sm)]",
  OPTION: `${FOCUS_RING_CLASS} relative flex items-center justify-center gap-[0.4em] rounded-full px-3 py-1 text-[length:var(--font-sm)] font-medium transition-colors duration-150 max-sm:min-w-target max-sm:px-2 [&>svg]:size-[1.15em] [&>svg]:shrink-0`,
  SIZE: {
    [ESegmentedSize.DEFAULT]: "max-sm:min-h-target",
    [ESegmentedSize.COMPACT]: "max-sm:min-h-[max(2rem,32px)] max-sm:py-0.5 touch-target",
  },
  OPTION_LIST:
    "max-sm:h-[max(2.75rem,44px)] max-sm:justify-start max-sm:rounded-[var(--radius-sm)]",
  ACTIVE: "text-[var(--color-chip-active-text)]",
  ACTIVE_FLAT: "text-[var(--color-primary)]",
  INACTIVE:
    "text-[var(--color-text-secondary)] enabled:hover:text-[var(--color-text)] disabled:cursor-not-allowed",
  DISABLED: "opacity-50",
  LABEL: "max-w-48 truncate max-sm:sr-only",
  LABEL_SHOWN: "whitespace-nowrap",
  TRACK_TRUNCATED: "max-w-full",
  OPTION_TRUNCATED: "min-w-0",
  LABEL_TRUNCATED: "min-w-0 truncate",
} as const;

export const SEGMENT_ICON_EM = 1.15;

export const CONNECTED_SEGMENTS_CLASSES = {
  ROOT: "connected-segments flex flex-col gap-2",
  TRACK: `${FORM_CONTROL_CLASSES.FRAME} ${FORM_CONTROL_CLASSES.BORDER_COLOR} relative grid auto-cols-fr grid-flow-col divide-x divide-[var(--color-border)] overflow-hidden`,
  INDICATOR: "pointer-events-none absolute top-0 left-0 bg-[var(--color-chip-active-bg)]",
  INDICATOR_MOTION: "nav-indicator",
  // * inset: the track clips anything drawn outside a segment
  SEGMENT:
    "connected-segment relative flex min-h-target min-w-0 cursor-pointer items-center justify-center gap-2 px-3 py-2 text-center focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-[var(--color-brand)] max-sm:flex-col max-sm:gap-1 max-sm:px-1",
  IDLE: "text-[var(--color-text)] transition-[background-color] duration-150 hover:bg-[var(--color-surface-secondary)]",
  SELECTED: "font-medium text-[var(--color-primary)]",
  // * the highlight in the server's HTML, until the indicator is measured and takes over
  SELECTED_STATIC: "bg-[var(--color-chip-active-bg)]",
  ICON: "flex shrink-0 [&_svg]:size-[1.15em]",
  LABEL: "min-w-0 hyphens-auto [overflow-wrap:anywhere]",
  DESCRIPTIONS: "grid text-center text-[var(--color-text-secondary)]",
  DESCRIPTION: "connected-description col-start-1 row-start-1 data-[shown=false]:opacity-0",
} as const;
