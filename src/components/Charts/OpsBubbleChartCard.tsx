import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { clampChartValue, formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsBubbleChartData } from "./types";

export type OpsBubbleChartCardProps = OpsCardProps<OpsBubbleChartData>;

/** Three-variable plot where x/y show two measures and bubble area shows a third. */
export function OpsBubbleChartCard({ data, ...props }: OpsBubbleChartCardProps): JSX.Element {
  const points = data.points.filter((point) => [point.x, point.y, point.size].every(Number.isFinite) && point.size >= 0);
  const xs = points.map(({ x }) => x); const ys = points.map(({ y }) => y); const minX = Math.min(...xs, 0); const maxX = Math.max(...xs, 1); const minY = Math.min(...ys, 0); const maxY = Math.max(...ys, 1); const maxSize = Math.max(1, ...points.map(({ size }) => size));
  const width = 720; const height = data.height ?? 300; const plot = { left: 58, right: width - 22, top: 18, bottom: height - 46 };
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {points.length ? <div className="ops-chart-card__custom ops-chart-card__svg-wrap"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={data.title}>
      {[0, 1, 2, 3, 4].map((tick) => <g key={tick}><line x1={plot.left} x2={plot.right} y1={plot.top + tick * ((plot.bottom - plot.top) / 4)} y2={plot.top + tick * ((plot.bottom - plot.top) / 4)} className="ops-chart-card__svg-grid" /><text x={plot.left - 8} y={plot.top + tick * ((plot.bottom - plot.top) / 4) + 3} textAnchor="end" className="ops-chart-card__svg-label">{formatOpsChartValue(maxY - tick * ((maxY - minY) / 4), { ...data, valueFormat: data.yValueFormat })}</text></g>)}
      {points.map((point, index) => { const cx = plot.left + (clampChartValue(point.x, minX, maxX) / 100) * (plot.right - plot.left); const cy = plot.bottom - (clampChartValue(point.y, minY, maxY) / 100) * (plot.bottom - plot.top); const radius = 5 + Math.sqrt(point.size / maxSize) * 15; return <g key={point.id ?? `${point.label}-${index}`}><title>{`${point.label}: ${data.xAxisLabel} ${formatOpsChartValue(point.x, { ...data, valueFormat: data.xValueFormat })}, ${data.yAxisLabel} ${formatOpsChartValue(point.y, { ...data, valueFormat: data.yValueFormat })}, ${data.sizeLabel ?? "size"} ${point.size}`}</title><circle cx={cx} cy={cy} r={radius} fill={point.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length]} fillOpacity=".72" stroke="var(--ops-chart-surface, #fff)" strokeWidth="2" /></g>; })}
      <text x={width / 2} y={height - 8} textAnchor="middle" className="ops-chart-card__svg-axis-title">{data.xAxisLabel}</text><text x="14" y={height / 2} textAnchor="middle" transform={`rotate(-90 14 ${height / 2})`} className="ops-chart-card__svg-axis-title">{data.yAxisLabel}</text>
    </svg></div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
