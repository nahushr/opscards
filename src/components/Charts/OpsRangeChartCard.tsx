import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { clampChartValue, formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsRangeChartData } from "./types";

export type OpsRangeChartCardProps = OpsCardProps<OpsRangeChartData>;

/** Interval plot for expected ranges, confidence bands, and observed values. */
export function OpsRangeChartCard({ data, ...props }: OpsRangeChartCardProps): JSX.Element {
  const points = data.points.filter((point) => Number.isFinite(point.low) && Number.isFinite(point.high) && point.high >= point.low);
  const values = points.flatMap((point) => [point.low, point.high, ...(point.value == null ? [] : [point.value])]); const min = Math.min(...values, 0); const max = Math.max(...values, 1);
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {points.length ? <div className="ops-chart-card__custom ops-chart-card__range" style={{ minHeight: data.height ?? 260 }}>
      {points.map((point, index) => <div className="ops-chart-card__range-row" key={`${point.label}-${index}`}><strong>{point.label}</strong><div className="ops-chart-card__range-track"><i style={{ left: `${clampChartValue(point.low, min, max)}%`, width: `${Math.max(1, clampChartValue(point.high, min, max) - clampChartValue(point.low, min, max))}%`, background: point.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length] }} /><span style={{ left: `${clampChartValue(point.low, min, max)}%` }} /><span className="is-high" style={{ left: `${clampChartValue(point.high, min, max)}%` }} />{point.value != null && <b style={{ left: `${clampChartValue(point.value, min, max)}%` }} title={data.labels.rangeObservedTemplate?.replace("{value}", formatOpsChartValue(point.value, data))} />}</div><small>{formatOpsChartValue(point.low, data)} – {formatOpsChartValue(point.high, data)}{point.value == null ? "" : data.labels.rangeObservedTemplate ? ` · ${data.labels.rangeObservedTemplate.replace("{value}", formatOpsChartValue(point.value, data))}` : ` · ${formatOpsChartValue(point.value, data)}`}</small></div>)}
      <div className="ops-chart-card__range-scale"><span>{formatOpsChartValue(min, data)}</span><span>{formatOpsChartValue((min + max) / 2, data)}</span><span>{formatOpsChartValue(max, data)}</span></div>
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
