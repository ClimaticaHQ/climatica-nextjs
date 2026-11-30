"use client";

import dynamic from "next/dynamic";
import { ChartSkeleton } from "@/components/UI/ChartSkeleton";
import { TYPICAL_CLIMATES_CLASSES } from "../info.constant";
import { IndicatorsFigureSkeleton, WalterLiethFigureSkeleton } from "./FigureFrames";

// * client-side only: Recharts measures the page
export const LazyWalterLiethFigureChart = dynamic(
  () => import("./FigureCharts").then(({ WalterLiethFigureChart }) => WalterLiethFigureChart),
  { ssr: false, loading: () => <WalterLiethFigureSkeleton /> },
);

export const LazyIndicatorsFigureChart = dynamic(
  () => import("./FigureCharts").then(({ IndicatorsFigureChart }) => IndicatorsFigureChart),
  { ssr: false, loading: () => <IndicatorsFigureSkeleton /> },
);

export const LazyTypicalClimateChart = dynamic(
  () => import("./FigureCharts").then(({ TypicalClimateChart }) => TypicalClimateChart),
  {
    ssr: false,
    loading: () => <ChartSkeleton heightClass={TYPICAL_CLIMATES_CLASSES.PLOT} />,
  },
);
