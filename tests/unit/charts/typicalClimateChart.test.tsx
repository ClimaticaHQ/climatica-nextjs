// @vitest-environment jsdom
import { TypicalClimateChart } from "@/components/info/figures/FigureCharts";
import { TYPICAL_CLIMATE_FIGURES } from "@/components/info/figures/figures.constant";
import { TYPICAL_CLIMATES_CLASSES } from "@/components/info/info.constant";
import { WalterLiethChart } from "@/components/WalterLiethChart";
import { useChartModel } from "@/hooks/charts/useChartModel";
import messages from "@/i18n/locales/en.json";
import { isCompleteSeries } from "@/utils";
import { cleanup, render, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { cloneElement, isValidElement, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { stubChartEnvironment } from "./chartTestEnv";

const SIZE = { width: 640, height: 280 };

// * jsdom measures nothing: Recharts' responsive container gets a fixed size
vi.mock("recharts", async (importOriginal) => {
  const recharts = await importOriginal<typeof import("recharts")>();
  return {
    ...recharts,
    ResponsiveContainer: ({ children }: { children: ReactNode }) =>
      isValidElement(children) ? cloneElement(children, SIZE) : null,
  };
});

beforeEach(stubChartEnvironment);
afterEach(cleanup);

const SERIES_LIST = TYPICAL_CLIMATE_FIGURES.find(({ KEY }) => KEY === "beijing")?.SERIES_LIST ?? [];

function FullChart() {
  const model = useChartModel(SERIES_LIST);
  const series = model.series[0]?.walterLieth;
  if (series === undefined || !isCompleteSeries(series)) return null;
  return (
    <WalterLiethChart
      series={series}
      domain={model.domain}
      isStatic
      footer={<p data-legend>legend</p>}
    />
  );
}

const renderChart = async (chart: ReactNode) => {
  const { container } = render(
    <NextIntlClientProvider locale="en" messages={messages}>
      {chart}
    </NextIntlClientProvider>,
  );
  await waitFor(() => expect(container.querySelector("svg path[fill^='url(']")).not.toBeNull());
  return container;
};

const texts = (container: HTMLElement) =>
  [...container.querySelectorAll("svg text")].map((text) => text.textContent);

const paints = (container: HTMLElement) => {
  const values = [...container.querySelectorAll("svg *")].flatMap((element) =>
    ["fill", "stroke"].map((name) => element.getAttribute(name) ?? ""),
  );
  return [...new Set(values.filter((value) => value.startsWith("var(")))].sort();
};

describe("the typical climate chart", () => {
  it("draws the plot alone in a landscape box: no header, legend or annotations", async () => {
    const container = await renderChart(<TypicalClimateChart seriesList={SERIES_LIST} />);
    const children = [...(container.querySelector("figure")?.children ?? [])];
    expect(children.map((child) => child.hasAttribute("data-chart-plot"))).toEqual([true]);
    expect(children[0]?.className).toContain(TYPICAL_CLIMATES_CLASSES.PLOT);
    expect(container.querySelector("[data-legend], [data-annotation-number]")).toBeNull();
  });

  it("keeps the axes' °C / mm titles", async () => {
    const shown = texts(await renderChart(<TypicalClimateChart seriesList={SERIES_LIST} />));
    expect(shown).toEqual(expect.arrayContaining(["°C", "mm"]));
  });

  it("leaves out only what the full chart adds: its header", async () => {
    const container = await renderChart(<FullChart />);
    expect(container.querySelector("figure")?.children.length).toBeGreaterThan(2);
  });

  it("keeps the full chart's colours, fills and patterns", async () => {
    const full = paints(await renderChart(<FullChart />));
    cleanup();
    const gallery = paints(await renderChart(<TypicalClimateChart seriesList={SERIES_LIST} />));
    expect(gallery).toEqual(full);
    expect(gallery.length).toBeGreaterThan(0);
  });
});
