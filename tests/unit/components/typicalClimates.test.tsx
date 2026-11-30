// @vitest-environment jsdom
import { TYPICAL_CLIMATE_FIGURES } from "@/components/info/figures/figures.constant";
import { TypicalClimates } from "@/components/info/parts/TypicalClimates";
import de from "@/i18n/locales/de.json";
import en from "@/i18n/locales/en.json";
import { pickAridMonths, pickFrostMonths, pickVeryHumidMonths } from "@/utils/infoFigure.util";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { stubChartEnvironment } from "../charts/chartTestEnv";

beforeEach(stubChartEnvironment);
afterEach(cleanup);

const renderGallery = (locale: string, messages: typeof en) =>
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <TypicalClimates />
    </NextIntlClientProvider>,
  );

const hrefs = () =>
  screen
    .getAllByRole("link", { name: /City Climate|Klima der Stadt/ })
    .map((link) => link.getAttribute("href"));

describe("the typical climates gallery", () => {
  it("opens each city in City Climate at the diagram's 1970–2000 normal and 30″ grid", () => {
    renderGallery("en", en);
    expect(hrefs()).toEqual([
      "/climate-statistics?city=Madrid&lat=40.4168&lng=-3.7038&grid=30s",
      "/climate-statistics?city=London&lat=51.5074&lng=-0.1278&grid=30s",
      "/climate-statistics?city=Beijing&lat=39.9042&lng=116.4074&grid=30s",
      "/climate-statistics?city=Cairo&lat=30.0444&lng=31.2357&grid=30s",
      "/climate-statistics?city=Kyiv&lat=50.4501&lng=30.5234&grid=30s",
    ]);
  });

  it("names the cities in the reader's language", () => {
    renderGallery("de", de);
    expect(hrefs()[2]).toBe("/climate-statistics?city=Peking&lat=39.9042&lng=116.4074&grid=30s");
    expect(screen.getByText("Kairo")).toBeTruthy();
  });

  it("links the Köppen–Geiger maps in a new tab", () => {
    renderGallery("en", en);
    const link = screen.getByRole("link", { name: /Köppen–Geiger maps \(Beck et al., 2023\)/ });
    expect(link.getAttribute("href")).toBe("https://doi.org/10.1038/s41597-023-02549-6");
    expect(link.getAttribute("target")).toBe("_blank");
  });
});

describe("each snapshot shows what its line describes", () => {
  const dataOf = (key: string) =>
    TYPICAL_CLIMATE_FIGURES.find(({ KEY }) => KEY === key)?.SERIES_LIST[0]?.data ?? [];

  it("Madrid: an arid summer, no arid winter", () => {
    const arid = pickAridMonths(dataOf("madrid"));
    expect(arid).toEqual(expect.arrayContaining([6, 7, 8]));
    expect(arid).not.toEqual(expect.arrayContaining([12]));
    expect(arid).not.toContain(1);
  });

  it("London: no arid month", () => {
    expect(pickAridMonths(dataOf("london"))).toEqual([]);
  });

  it("Beijing: a very humid summer and winter frost", () => {
    expect(pickVeryHumidMonths(dataOf("beijing"))).toEqual(expect.arrayContaining([7]));
    expect(pickFrostMonths(dataOf("beijing"))).toEqual(expect.arrayContaining([1, 2, 12]));
  });

  it("Cairo: arid all year", () => {
    expect(pickAridMonths(dataOf("cairo"))).toHaveLength(12);
  });

  it("Kyiv: a long winter frost band", () => {
    expect(pickFrostMonths(dataOf("kyiv"))).toEqual(expect.arrayContaining([11, 12, 1, 2, 3]));
  });
});
