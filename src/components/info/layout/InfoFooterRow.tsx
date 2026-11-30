"use client";

import { useIsWrapped } from "@/hooks/ui";
import { INFO_CLASSES as C } from "../info.constant";
import type { TInfoFooterRowProps } from "../info.type";

export function InfoFooterRow({ links, copyright }: TInfoFooterRowProps) {
  const { rowRef, itemRef, isWrapped } = useIsWrapped<HTMLElement, HTMLParagraphElement>();

  return (
    <footer
      ref={rowRef}
      role="contentinfo"
      className={`${C.FOOTER} ${isWrapped ? C.FOOTER_STACKED : C.FOOTER_ROW}`}
    >
      <div className={C.FOOTER_ACTIONS}>{links}</div>
      <p ref={itemRef} className={C.FOOTER_COPYRIGHT}>
        {copyright}
      </p>
    </footer>
  );
}
