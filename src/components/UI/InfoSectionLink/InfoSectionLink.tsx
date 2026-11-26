import { getInfoSectionHref } from "@/utils/info.util";
import Link from "next/link";
import { INFO_SECTION_LINK_CLASS } from "./InfoSectionLink.constant";
import type { TInfoSectionLinkProps } from "./InfoSectionLink.type";

export function InfoSectionLink({
  sectionId,
  className = INFO_SECTION_LINK_CLASS,
  children,
}: TInfoSectionLinkProps) {
  return (
    <Link href={getInfoSectionHref(sectionId)} className={className}>
      {children}
    </Link>
  );
}
