import { usePopover } from "@/hooks/ui/usePopover";
import type { MouseEvent } from "react";
import { EPopoverVariant } from "@/enums";
import {
  POPOVER_BUTTON_CLASSES,
  POPOVER_CLASSES as C,
  POPOVER_ROOT_CLASSES,
} from "./Popover.constant";
import type { TPopoverProps } from "./Popover.type";

export function Popover({
  trigger,
  label,
  variant = EPopoverVariant.DEFAULT,
  children,
}: TPopoverProps) {
  const { isOpen, toggle, close, rootRef, buttonRef, panelId } = usePopover();
  const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest("a[href]")) close();
  };

  return (
    <div ref={rootRef} className={POPOVER_ROOT_CLASSES[variant]}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={variant === EPopoverVariant.ICON ? label : undefined}
        onClick={toggle}
        className={POPOVER_BUTTON_CLASSES[variant]}
      >
        {trigger}
      </button>
      <div
        id={panelId}
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        hidden={!isOpen}
        onClick={handlePanelClick}
        className={C.PANEL}
      >
        {children}
      </div>
    </div>
  );
}
