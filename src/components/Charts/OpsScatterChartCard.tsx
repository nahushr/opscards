import { ScatterChart } from "@mui/x-charts/ScatterChart";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsChartValueFormat, OpsScatterChartData } from "./types";

export type OpsScatterChartCardProps = OpsCardProps<OpsScatterChartData>;

/** Scatter chart card for exploring relationships between two numeric measures. */
export function OpsScatterChartCard({ data, ...props }: OpsScatterChartCardProps): JSX.Element {
  const series = data.series.map((item, index) => ({
    id: item.id ?? `scatter-series-${index + 1}`,
    label: item.label,
    data: item.data.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y)),
    color: item.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length],
    markerSize: item.markerSize ?? 8,
  }));
  const hasData = series.some((item) => item.data.length > 0);
  const formatAxisValue = (value: number, valueFormat?: OpsChartValueFormat) =>
    formatOpsChartValue(value, {
      locale: data.locale,
      currency: data.currency,
      currencyDisplay: data.currencyDisplay,
      valueFormat: valueFormat ?? "number",
    });

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {hasData ? (
        <div className="ops-chart-card__plot">
          <ScatterChart
            title={data.title}
            desc={data.subtitle}
            height={data.height ?? 300}
            xAxis={[{
              label: data.xAxisLabel,
              scaleType: "linear",
              valueFormatter: (value: number) => formatAxisValue(value, data.xValueFormat),
            }]}
            yAxis={[{
              label: data.yAxisLabel,
              scaleType: "linear",
              valueFormatter: (value: number) => formatAxisValue(value, data.yValueFormat),
            }]}
            series={series}
            grid={{ horizontal: true, vertical: true }}
            hideLegend={data.showLegend === false || series.length < 2}
            margin={{ top: 20, right: 20, bottom: 48, left: 60 }}
          />
        </div>
      ) : <OpsChartEmptyState labels={data.labels} />}
    </OpsChartFrame>
  );
}
