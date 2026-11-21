import { BarChart } from "@mui/x-charts/BarChart";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, normalizeOpsChartSeries } from "./utils";
import type { OpsCartesianChartData } from "./types";

export type OpsHorizontalBarChartCardProps = OpsCardProps<OpsCartesianChartData>;

/** Horizontal bars make ranked categories and long labels easier to scan. */
export function OpsHorizontalBarChartCard({ data, ...props }: OpsHorizontalBarChartCardProps): JSX.Element {
  const series = normalizeOpsChartSeries(data.series, data.categories, data).map((item) => ({
    ...item,
    layout: "horizontal" as const,
  }));
  const hasData = data.categories.length > 0 && series.some((item) => item.data.some((value) => value != null));
  const leftAxisWidth = Math.min(
    280,
    Math.max(110, ...data.categories.map((category) => category.length * 7 + 20)),
  );

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {hasData ? (
        <div className="ops-chart-card__plot">
          <BarChart
            title={data.title}
            desc={data.subtitle}
            layout="horizontal"
            height={data.height ?? Math.max(280, data.categories.length * 44)}
            xAxis={[{ valueFormatter: (value: number) => formatOpsChartValue(value, data) }]}
            yAxis={[{ data: [...data.categories], scaleType: "band", width: leftAxisWidth }]}
            series={series}
            grid={{ vertical: true }}
            hideLegend={data.showLegend === false || series.length < 2}
            margin={{ top: 16, right: 20, bottom: 24, left: 12 }}
          />
        </div>
      ) : <OpsChartEmptyState labels={data.labels} />}
    </OpsChartFrame>
  );
}
