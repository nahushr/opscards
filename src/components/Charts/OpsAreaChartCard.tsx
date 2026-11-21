import { LineChart } from "@mui/x-charts/LineChart";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, normalizeOpsChartSeries } from "./utils";
import type { OpsCartesianChartData } from "./types";

export type OpsAreaChartCardProps = OpsCardProps<OpsCartesianChartData>;

export function OpsAreaChartCard({ data, ...props }: OpsAreaChartCardProps): JSX.Element {
  const series = normalizeOpsChartSeries(data.series, data.categories, data, true);
  const hasData = data.categories.length > 0 && series.some((item) => item.data.some((value) => value != null));

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {hasData ? (
        <div className="ops-chart-card__plot">
          <LineChart
            title={data.title}
            desc={data.subtitle}
            height={data.height ?? 280}
            xAxis={[{ data: [...data.categories], scaleType: "point" }]}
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
