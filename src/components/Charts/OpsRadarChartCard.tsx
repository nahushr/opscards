import { RadarChart } from "@mui/x-charts/RadarChart";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { OPS_CHART_PALETTE } from "./utils";
import type { OpsRadarChartData } from "./types";

export type OpsRadarChartCardProps = OpsCardProps<OpsRadarChartData>;

/** Radar chart card for comparing operational performance across several dimensions. */
export function OpsRadarChartCard({ data, ...props }: OpsRadarChartCardProps): JSX.Element {
  const series = data.series.map((item, index) => ({
    id: item.id ?? `radar-series-${index + 1}`,
    label: item.label,
    data: data.metrics.map((_, metricIndex) => {
      const value = item.data[metricIndex];
      return Number.isFinite(value) ? value : 0;
    }),
    color: item.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length],
    fillArea: item.fillArea ?? true,
  }));
  const hasData = data.metrics.length > 2 && series.some((item) => item.data.some((value) => value > 0));

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {hasData ? (
        <div className="ops-chart-card__plot">
          <RadarChart
            title={data.title}
            desc={data.subtitle}
            height={data.height ?? 330}
            radar={{ metrics: [...data.metrics], ...(data.max ? { max: data.max } : {}) }}
            series={series}
            hideLegend={data.showLegend === false || series.length < 2}
          />
        </div>
      ) : <OpsChartEmptyState labels={data.labels} />}
    </OpsChartFrame>
  );
}
