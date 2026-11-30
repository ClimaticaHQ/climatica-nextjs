// @vitest-environment jsdom
import { CELL_AREAS, CELL_SIZES } from "@/constants";
import { EDisplayMetric } from "@/enums";
import { useCellSizeLabel } from "@/hooks/ui/useCellSizeLabel";
import de from "@/i18n/locales/de.json";
import en from "@/i18n/locales/en.json";
import type { TCellSize } from "@/types";
import { formatValue } from "@/utils/displayFormat.util";
import { getCellAreaKm2, getFootballPitchCount } from "@/utils/info.util";
import { renderHook } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

const SIZES = [
  CELL_SIZES.TEN_MINUTES,
  CELL_SIZES.FIVE_MINUTES,
  CELL_SIZES.TWO_POINT_FIVE_MINUTES,
  CELL_SIZES.THIRTY_SECONDS,
];

const shownArea = (size: TCellSize, locale = "en") =>
  formatValue(getCellAreaKm2(size), { metric: CELL_AREAS[size].DISPLAY_METRIC, locale });

const labelsIn = (locale: string, messages: typeof en) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
  const { result } = renderHook(() => useCellSizeLabel(), { wrapper });
  return SIZES.map((size) => result.current(size));
};

describe("a cell's area at the equator", () => {
  it.each([
    [CELL_SIZES.TEN_MINUTES, 344.2],
    [CELL_SIZES.FIVE_MINUTES, 86.06],
    [CELL_SIZES.TWO_POINT_FIVE_MINUTES, 21.51],
    [CELL_SIZES.THIRTY_SECONDS, 0.8606],
  ])("%s is computed from its arc size", (size, area) => {
    expect(getCellAreaKm2(size)).toBeCloseTo(area, 1);
  });

  it("is shown as ≈ 344 / 86 / 21.5 / 0.86 km², in the locale's digits", () => {
    expect(SIZES.map((size) => shownArea(size))).toEqual(["344", "86", "21.5", "0.86"]);
    expect(shownArea(CELL_SIZES.THIRTY_SECONDS, "de")).toBe("0,86");
  });

  it("compares to about 3,000 and 120 football pitches", () => {
    const pitches = (size: TCellSize) =>
      formatValue(getFootballPitchCount(getCellAreaKm2(size)), {
        metric: EDisplayMetric.COMPARISON_COUNT,
        locale: "en",
      });
    expect(pitches(CELL_SIZES.TWO_POINT_FIVE_MINUTES)).toBe("3,000");
    expect(pitches(CELL_SIZES.THIRTY_SECONDS)).toBe("120");
    expect(
      formatValue(getFootballPitchCount(getCellAreaKm2(CELL_SIZES.TWO_POINT_FIVE_MINUTES)), {
        metric: EDisplayMetric.COMPARISON_COUNT,
        locale: "de",
      }),
    ).toBe("3.000");
  });
});

describe("the resolution labels", () => {
  it("use WorldClim's rounded areas: ~340 / ~86 / ~21 / ~1 km²", () => {
    expect(SIZES.map((size) => CELL_AREAS[size].WORLDCLIM_KM2)).toEqual([340, 86, 21, 1]);
    expect(labelsIn("en", en)).toEqual([
      "10 min (~340 km²)",
      "5 min (~86 km²)",
      "2.5 min (~21 km²)",
      "30 sec (~1 km²)",
    ]);
  });

  it("keep each locale's wording, only the area from the source", () => {
    expect(labelsIn("de", de)).toEqual([
      "10 Min (~340 km²)",
      "5 Min (~86 km²)",
      "2.5 Min (~21 km²)",
      "30 Sek (~1 km²)",
    ]);
  });
});
