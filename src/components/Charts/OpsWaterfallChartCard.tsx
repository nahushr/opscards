import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsWaterfallChartData } from "./types";

export type OpsWaterfallChartCardProps = OpsCardProps<OpsWaterfallChartData>;

/** Contribution chart showing how positive and negative movements change a total. */
export function OpsWaterfallChartCard({ data, ...props }: OpsWaterfallChartCardProps): JSX.Element {
  const steps = data.steps.filter((step) => Number.isFinite(step.value));
  let running = data.startValue;
  const entries = [{ label: data.startLabel, from: 0, to: data.startValue, total: data.startValue, color: OPS_CHART_PALETTE[0] }, ...steps.map((step, index) => {
    const from = running; running += step.value;
    return { label: step.label, from: Math.min(from, running), to: Math.max(from, running), total: running, color: step.color ?? (step.value >= 0 ? OPS_CHART_PALETTE[2] : OPS_CHART_PALETTE[3]), index };
  }), { label: data.endLabel, from: 0, to: data.endValue ?? running, total: data.endValue ?? running, color: OPS_CHART_PALETTE[0] }];
  const values = entries.flatMap((entry) => [entry.from, entry.to]); const low = Math.min(0, ...values); const high = Math.max(1, ...values); const span = high - low || 1;
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {steps.length ? <div className="ops-chart-card__custom ops-chart-card__waterfall" style={{ minHeight: data.height ?? 280 }} role="img" aria-label={data.title}>
      <div className="ops-chart-card__waterfall-bars">{entries.map((entry, index) => { const bottom = ((entry.from - low) / span) * 100; const height = Math.max(2, ((entry.to - entry.from) / span) * 100); return <div className="ops-chart-card__waterfall-item" key={`${entry.label}-${index}`} title={`${entry.label}: ${formatOpsChartValue(entry.total, data)}`}>
        <strong>{formatOpsChartValue(entry.total, data)}</strong><div className="ops-chart-card__waterfall-track"><span style={{ bottom: `${bottom}%`, height: `${height}%`, background: entry.color }} /></div><span>{entry.label}</span>
      </div>; })}</div>
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
