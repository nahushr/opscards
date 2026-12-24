import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue } from "./utils";
import type { OpsHeatmapChartData } from "./types";

export type OpsHeatmapChartCardProps = OpsCardProps<OpsHeatmapChartData>;

/** Matrix heatmap for cross-tabulating measures across two dimensions. */
export function OpsHeatmapChartCard({ data, ...props }: OpsHeatmapChartCardProps): JSX.Element {
  const values = data.rows.flatMap((row) => row.values).filter((value): value is number => value != null && Number.isFinite(value));
  const min = data.min ?? Math.min(0, ...values); const max = data.max ?? Math.max(1, ...values); const span = max - min || 1;
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {values.length && data.columns.length ? <div className="ops-chart-card__custom ops-chart-card__heatmap" style={{ minHeight: data.height ?? 280, gridTemplateColumns: `minmax(110px, 1.15fr) repeat(${data.columns.length}, minmax(42px, 1fr))` }}>
      <span /><div className="ops-chart-card__heatmap-header">{data.columns.map((column, index) => <strong key={`${column}-${index}`}>{column}</strong>)}</div>
      {data.rows.map((row, rowIndex) => <div className="ops-chart-card__heatmap-row" key={`${row.label}-${rowIndex}`}><strong>{row.label}</strong>{data.columns.map((column, columnIndex) => { const value = row.values[columnIndex]; const intensity = value == null ? 0 : Math.max(0, Math.min(1, (value - min) / span)); return <span className={value == null ? "is-empty" : ""} key={`${column}-${columnIndex}`} title={value == null ? data.labels.missingValueLabel ? `${row.label} · ${column}: ${data.labels.missingValueLabel}` : `${row.label} · ${column}` : `${row.label} · ${column}: ${formatOpsChartValue(value, data)}`} style={value == null ? undefined : { background: `color-mix(in srgb, var(--ops-chart-accent, #16836d) ${Math.round(12 + intensity * 72)}%, var(--ops-chart-surface, #fff))`, color: intensity > .6 ? "#fff" : "var(--ops-chart-ink, #27382e)" }}>{value == null ? (data.labels.missingValueLabel ?? "—") : formatOpsChartValue(value, data)}</span>; })}</div>)}
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
