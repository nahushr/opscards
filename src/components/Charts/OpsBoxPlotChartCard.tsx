import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { clampChartValue, formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsBoxPlotChartData } from "./types";

export type OpsBoxPlotChartCardProps = OpsCardProps<OpsBoxPlotChartData>;

/** Five-number summary chart for comparing spread, median, and outliers. */
export function OpsBoxPlotChartCard({ data, ...props }: OpsBoxPlotChartCardProps): JSX.Element {
  const rows = data.categories.filter(({ summary }) => [summary.min, summary.firstQuartile, summary.median, summary.thirdQuartile, summary.max].every(Number.isFinite));
  const all = rows.flatMap(({ summary }) => [summary.min, summary.max, ...(summary.outliers ?? [])]);
  const min = Math.min(...all, 0); const max = Math.max(...all, 1); const span = max - min || 1;
  const pos = (value: number) => clampChartValue(value, min, max);
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {rows.length ? <div className="ops-chart-card__custom ops-chart-card__boxplot" style={{ minHeight: data.height ?? 270 }} aria-label={data.title}>
      {rows.map(({ label, summary, color }, index) => <div className="ops-chart-card__boxplot-row" key={`${label}-${index}`}>
        <span className="ops-chart-card__boxplot-label">{label}</span><div className="ops-chart-card__boxplot-track" title={`${formatOpsChartValue(summary.min, data)}–${formatOpsChartValue(summary.max, data)}`}>
          <span className="ops-chart-card__boxplot-whisker" style={{ left: `${pos(summary.min)}%`, width: `${Math.max(0, pos(summary.max) - pos(summary.min))}%` }} />
          <span className="ops-chart-card__boxplot-cap" style={{ left: `${pos(summary.min)}%` }} /><span className="ops-chart-card__boxplot-cap is-end" style={{ left: `${pos(summary.max)}%` }} />
          <span className="ops-chart-card__boxplot-range" style={{ left: `${pos(summary.firstQuartile)}%`, width: `${Math.max(1, pos(summary.thirdQuartile) - pos(summary.firstQuartile))}%`, background: color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length] }} />
          <span className="ops-chart-card__boxplot-median" style={{ left: `${pos(summary.median)}%` }} />
          {(summary.outliers ?? []).map((point, outlierIndex) => <i key={outlierIndex} title={data.labels.outlierTemplate?.replace("{value}", formatOpsChartValue(point, data))} style={{ left: `${pos(point)}%` }} />)}
        </div><span className="ops-chart-card__boxplot-summary">{data.labels.medianTemplate?.replace("{value}", formatOpsChartValue(summary.median, data)) ?? formatOpsChartValue(summary.median, data)}</span>
      </div>)}
      <div className="ops-chart-card__boxplot-scale"><span>{formatOpsChartValue(min, data)}</span><span>{formatOpsChartValue(min + span / 2, data)}</span><span>{formatOpsChartValue(max, data)}</span></div>
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
