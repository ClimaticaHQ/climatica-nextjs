import { ChartLoadingContext } from "@/components/charts/chartLoading.context";
import { WALTER_LIETH_CONVENTION_COLORS, WALTER_LIETH_DIAGRAM } from "@/constants";
import type { TWalterLiethChartProps, TWalterLiethDiagramProps } from "@/types";
import { isCompleteSeries } from "@/utils";
import { getPairShape } from "@/utils/seriesShape.util";
import { useContext } from "react";
import { WalterLiethFrame, WalterLiethPlot, WalterLiethTooltip } from "./components";
import { useWalterLiethChart } from "./hooks/useWalterLiethChart";
import { useWalterLiethSummary } from "./hooks/useWalterLiethSummary";

export function WalterLiethChart(props: TWalterLiethChartProps) {
  const {
    series,
    isCompact = false,
    isPanel = false,
    hasHeader = true,
    plotHeightClass,
    headerSlots,
    footer,
  } = props;
  const isLoading = useContext(ChartLoadingContext);
  const drawn = !isLoading && isCompleteSeries(series) ? series : null;
  const { summary, ariaLabel } = useWalterLiethSummary(drawn);

  return (
    <WalterLiethFrame
      series={series}
      summary={summary}
      ariaLabel={ariaLabel}
      isCompact={isCompact}
      isPanel={isPanel}
      hasHeader={hasHeader}
      plotHeightClass={plotHeightClass}
      headerSlots={headerSlots}
      footer={footer}
      plot={drawn && <Diagram {...props} series={drawn} />}
    />
  );
}

function Diagram({
  series,
  domain,
  isCompact = false,
  plotHeightClass,
  isStatic = false,
  syncId,
  monthOrder = WALTER_LIETH_DIAGRAM.CALENDAR_MONTH_ORDER,
  activeMonthIndex,
  onActiveMonthIndexChange,
  overlay,
  annotationBands,
}: TWalterLiethDiagramProps) {
  const chart = useWalterLiethChart({ series, monthOrder });

  return (
    <WalterLiethPlot
      rows={chart.rows}
      domain={domain}
      isCompact={isCompact}
      plotHeightClass={plotHeightClass}
      isStatic={isStatic}
      overlay={overlay}
      annotationBands={annotationBands}
      frost={chart.frost}
      syncId={syncId}
      tooltip={<WalterLiethTooltip />}
      activeMonthIndex={activeMonthIndex}
      onActiveMonthIndexChange={onActiveMonthIndexChange}
      layers={[
        {
          key: series.id,
          rows: chart.rows,
          segments: chart.segments,
          patternIds: chart.patternIds,
          colors: WALTER_LIETH_CONVENTION_COLORS,
          dotShape: series.shape ?? getPairShape(series.id),
        },
      ]}
    />
  );
}
