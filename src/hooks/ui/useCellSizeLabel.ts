"use client";

import { CELL_AREAS } from "@/constants";
import { EDisplayMetric } from "@/enums";
import type { TCellSize } from "@/types";
import { useTranslations } from "next-intl";
import { useDisplayFormat } from "./useDisplayFormat";

export function useCellSizeLabel() {
  const t = useTranslations();
  const { formatValue } = useDisplayFormat();

  return (size: TCellSize) =>
    t(`cellSizes.${size.replace(".", "_")}`, {
      area: formatValue(CELL_AREAS[size].WORLDCLIM_KM2, { metric: EDisplayMetric.CELL_AREA }),
    });
}
