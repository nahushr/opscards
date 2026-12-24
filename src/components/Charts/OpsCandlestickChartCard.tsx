import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsCandlestickChartData } from "./types";

export type OpsCandlestickChartCardProps = OpsCardProps<OpsCandlestickChartData>;

/** OHLC financial chart with candle bodies, wicks, and per-point accessible values. */
export function OpsCandlestickChartCard({ data, ...props }: OpsCandlestickChartCardProps): JSX.Element {
  const points = data.points.filter((point) => [point.open, point.high, point.low, point.close].every(Number.isFinite));
  const values = points.flatMap(({ open, high, low, close }) => [open, high, low, close]); const min = Math.min(...values, 0); const max = Math.max(...values, 1); const range = max - min || 1;
  const width = 720; const height = data.height ?? 300; const top = 16; const bottom = height - 34; const y = (value: number) => bottom - ((value - min) / range) * (bottom - top);
  const slot = width / Math.max(1, points.length); const candleWidth = Math.min(26, slot * .52);
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {points.length ? <div className="ops-chart-card__custom ops-chart-card__svg-wrap"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={data.title}>
      {[0, 1, 2, 3].map((step) => <line key={step} x1="42" x2={width - 8} y1={top + (step * (bottom - top)) / 3} y2={top + (step * (bottom - top)) / 3} className="ops-chart-card__svg-grid" />)}
      {points.map((point, index) => { const center = 44 + slot * index + slot / 2; const up = point.close >= point.open; const topValue = Math.max(point.open, point.close); const bodyHeight = Math.max(3, Math.abs(y(point.open) - y(point.close))); return <g key={`${point.label}-${index}`}><title>{`${point.label} · O ${formatOpsChartValue(point.open, data)} · H ${formatOpsChartValue(point.high, data)} · L ${formatOpsChartValue(point.low, data)} · C ${formatOpsChartValue(point.close, data)}`}</title><line x1={center} x2={center} y1={y(point.high)} y2={y(point.low)} stroke={up ? OPS_CHART_PALETTE[0] : OPS_CHART_PALETTE[3]} strokeWidth="2" /><rect x={center - candleWidth / 2} y={y(topValue)} width={candleWidth} height={bodyHeight} rx="2" fill={up ? OPS_CHART_PALETTE[0] : OPS_CHART_PALETTE[3]} /></g>; })}
      {points.map((point, index) => <text key={`${point.label}-tick`} x={44 + slot * index + slot / 2} y={height - 8} textAnchor="middle" className="ops-chart-card__svg-label">{point.label}</text>)}
    </svg></div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
