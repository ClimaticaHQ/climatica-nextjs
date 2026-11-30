"use client";

import { CELL_AREAS } from "@/constants";
import { EDisplayMetric } from "@/enums";
import type { TCellSize, TVariable } from "@/types";
import { getCellAreaKm2 } from "@/utils/info.util";
import { useTranslations } from "next-intl";
import { useDisplayFormat } from "../ui/useDisplayFormat";
import { useGridArcLabel } from "../ui/useGridArcLabel";

export function useDataPage() {
  const t = useTranslations();
  const { formatValue } = useDisplayFormat();
  const arcLabel = useGridArcLabel();

  return {
    arcLabel,
    elevation: (value: number) => formatValue(value, { metric: EDisplayMetric.ELEVATION }),
    temperature: (value: number) => formatValue(value, { metric: EDisplayMetric.TEMPERATURE }),
    cellLabel: (grid: TCellSize) =>
      t("info.data.cell.cellLabel", {
        size: arcLabel(grid),
        area: formatValue(getCellAreaKm2(grid), { metric: CELL_AREAS[grid].DISPLAY_METRIC }),
      }),
    variableNames: (variables: readonly TVariable[]) =>
      variables.map((variable) => t(`sidebar.variables.${variable}`)).join(", "),
  };
}
