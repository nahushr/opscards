import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricWaterfallCardData } from "./metricsTypes";

export type MetricWaterfallCardProps = OpsCardProps<MetricWaterfallCardData>;

/** Contribution waterfall showing how gains and losses affect a starting total. */
export function MetricWaterfallCard({ data, ...props }: MetricWaterfallCardProps): JSX.Element {
  const options = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };
  let running = data.startValue;
  const records: Array<{ label: string; from: number; to: number; total: boolean; value: number; kind?: "increase" | "decrease" | "total" }> = [{ label: data.startLabel ?? "Start", from: 0, to: data.startValue, total: true, value: data.startValue, kind: "total" }, ...data.steps.map((step) => {
    const from = running;
    const total = step.kind === "total";
    const to = total ? step.value : running + (step.kind === "decrease" ? -Math.abs(step.value) : Math.abs(step.value));
    running = to;
    return { label: step.label, from, to, total, value: step.value, kind: step.kind ?? (step.value < 0 ? "decrease" : "increase") };
  }), { label: data.endLabel ?? "End", from: 0, to: data.endValue ?? running, total: true, value: data.endValue ?? running, kind: "total" }];
  const min = Math.min(0, ...records.map((record) => Math.min(record.from, record.to)));
  const max = Math.max(1, ...records.map((record) => Math.max(record.from, record.to)));
  const range = Math.max(1, max - min);
  const height = 128;
  const width = 560;
  const slotWidth = width / records.length;
  const barWidth = Math.min(34, slotWidth * 0.56);
  const y = (value: number) => height - ((value - min) / range) * (height - 8);
  return <CardFrame data={data} variant="metric-waterfall" ariaLabel={`${data.title} contribution waterfall`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Contribution analysis</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className="ops-kpi__count">{data.steps.length} drivers</span></div>
    {data.subtitle && <p className="ops-kpi__detail">{data.subtitle}</p>}
    <div className="ops-kpi-waterfall__chart"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={records.map((record) => `${record.label} ${formatMetricDisplayValue(record.to, options)}`).join(", ")}>
      <line x1="0" x2={width} y1={y(0)} y2={y(0)} className="ops-kpi-waterfall__baseline" />
      {records.map((record, index) => { const x = index * slotWidth + (slotWidth - barWidth) / 2; const top = Math.min(y(record.from), y(record.to)); const barHeight = Math.max(3, Math.abs(y(record.from) - y(record.to))); const color = record.total ? "#387e59" : record.kind === "decrease" ? "#c66e61" : "#69a77a"; return <g key={`${record.label}-${index}`}><rect x={x} y={top} width={barWidth} height={barHeight} rx="4" fill={color} />{index < records.length - 1 && <line x1={x + barWidth} x2={(index + 1) * slotWidth + (slotWidth - barWidth) / 2} y1={y(record.to)} y2={y(record.to)} className="ops-kpi-waterfall__connector" />}</g>; })}
    </svg></div>
    <div className="ops-kpi-waterfall__labels">{records.map((record, index) => <span key={`${record.label}-${index}`} title={`${record.label}: ${formatMetricDisplayValue(record.to, options)}`}>{record.label}</span>)}</div>
    <div className="ops-kpi__footer"><span>{data.startLabel ?? "Starting value"} {formatMetricDisplayValue(data.startValue, options)}</span><strong>{data.endLabel ?? "Ending value"} {formatMetricDisplayValue(data.endValue ?? running, options)}</strong></div>
  </CardFrame>;
}
