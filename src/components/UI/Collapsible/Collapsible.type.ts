import type { ReactNode } from "react";

export type TCollapsibleProps = {
  isOpen: boolean;
  id?: string | undefined;
  children: ReactNode;
};
