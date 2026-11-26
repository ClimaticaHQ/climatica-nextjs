"use client";

import { Dropdown } from "@/components/UI/Dropdown";
import { InfoSectionLink } from "@/components/UI/InfoSectionLink";
import {
  CLIMATE_PERIOD_LABELS,
  FULL_VARIABLES_CLIMATE_PERIOD,
  INFO_SECTION_IDS,
} from "@/constants";
import { EFilterKey, EFilterNoteVariant } from "@/enums";
import { getGridSizeOptionStates, resolveGridSize, toCellSizeHandler } from "@/utils/filters.util";
import { useCellSizeLabel } from "@/hooks/ui/useCellSizeLabel";
import { useTranslations } from "next-intl";
import { useContext } from "react";
import { CellCountBadge } from "../CellCountBadge";
import { FilterNote, FilterSection } from "../FilterSection";
import { RESOLUTION_HELP_LINK_CLASS, RESOLUTION_LABEL_CLASS } from "../filters.constant";
import { FilterSectionTitleContext } from "../filters.context";
import type { TFilterSectionRenderProps } from "../filters.type";

export function ResolutionFilter({
  values,
  context,
  cellCount,
  isApplyBlocked,
  onChange,
}: TFilterSectionRenderProps) {
  const t = useTranslations();
  const isTitleShown = useContext(FilterSectionTitleContext);
  const cellSizeLabel = useCellSizeLabel();
  const options = getGridSizeOptionStates(values, context.view).map((option) => ({
    value: option.value,
    label: cellSizeLabel(option.value),
    // * only 30 s is ever withheld — it exists for one climate period's normals alone
    ...(option.isDisabled
      ? {
          disabled: true,
          description: t("cellSizes.onlyForPeriod", {
            period: CLIMATE_PERIOD_LABELS[FULL_VARIABLES_CLIMATE_PERIOD],
          }),
        }
      : {}),
  }));

  return (
    <FilterSection>
      <div className="flex flex-col gap-1.5">
        {isTitleShown && (
          <p className={RESOLUTION_LABEL_CLASS}>{t("climateStatistics.cellResolution")}</p>
        )}
        <Dropdown
          options={options}
          value={resolveGridSize(values, context.view)}
          onChange={toCellSizeHandler((gridSize) => onChange(EFilterKey.GRID_SIZE, gridSize))}
          className="w-full"
        />
        <InfoSectionLink
          sectionId={INFO_SECTION_IDS.RESOLUTIONS}
          className={RESOLUTION_HELP_LINK_CLASS}
        >
          {t("filters.resolutionHelp")}
        </InfoSectionLink>
      </div>
      {cellCount !== null && (
        <div className="mt-2 flex flex-col gap-1">
          <CellCountBadge count={cellCount} />
          {isApplyBlocked && (
            <FilterNote
              text={t("sidebar.cellCount.tooManyError")}
              variant={EFilterNoteVariant.ERROR}
            />
          )}
        </div>
      )}
    </FilterSection>
  );
}
