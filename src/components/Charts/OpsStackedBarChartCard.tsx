import { BarChart } from "@mui/x-charts/BarChart";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, normalizeOpsChartSeries } from "./utils";
import type { OpsCartesianChartData } from "./types";

export type OpsStackedBarChartCardProps = OpsCardProps<OpsCartesianChartData>;

/** Stacked bar chart for totals composed of multiple operational stages. */
export function OpsStackedBarChartCard({ data, ...props }: OpsStackedBarChartCardProps): JSX.Element {
  const series = normalizeOpsChartSeries(data.series, data.categories, data).map((item) => ({
    ...item,
    stack: item.stack ?? "ops-stack",
  }));
  const hasData = data.categories.length > 0 && series.some((item) => item.data.some((value) => value != null));

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {hasData ? (
        <div className="ops-chart-card__plot">
          <BarChart
            title={data.title}
            desc={data.subtitle}
            height={data.height ?? 280}
            xAxis={[{ data: [...data.categories], scaleType: "band" }]}
            yAxis={[{ valueFormatter: (value: number) => formatOpsChartValue(value, data) }]}
            series={series}
            grid={{ horizontal: true }}
            hideLegend={data.showLegend === false || series.length < 2}
            margin={{ top: 16, right: 16, bottom: 28, left: 12 }}
          />
        </div>
      ) : <OpsChartEmptyState labels={data.labels} />}
    </OpsChartFrame>
  );
}
