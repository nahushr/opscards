import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { clampChartValue, formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsBulletChartData } from "./types";

export type OpsBulletChartCardProps = OpsCardProps<OpsBulletChartData>;

/** Compact target chart with qualitative ranges, actual value, and target marker. */
export function OpsBulletChartCard({ data, ...props }: OpsBulletChartCardProps): JSX.Element {
  const items = data.items.filter((item) => Number.isFinite(item.value) && Number.isFinite(item.target));
  const max = data.max ?? Math.max(1, ...items.flatMap((item) => [item.value, item.target, ...item.ranges.map(({ to }) => to)]));
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {items.length ? <div className="ops-chart-card__custom ops-chart-card__bullets" style={{ minHeight: data.height ?? 260 }}>
      {items.map((item, index) => <div className="ops-chart-card__bullet" key={`${item.label}-${index}`}><div className="ops-chart-card__bullet-heading"><strong>{item.label}</strong><b>{formatOpsChartValue(item.value, data)} <span>/ {formatOpsChartValue(item.target, data)}</span></b></div>
        <div className="ops-chart-card__bullet-track" role="img" aria-label={`${item.label}: ${formatOpsChartValue(item.value, data)}${data.labels.targetTemplate ? `, ${data.labels.targetTemplate.replace("{value}", formatOpsChartValue(item.target, data))}` : `, ${formatOpsChartValue(item.target, data)}`}`}>
          {item.ranges.map((range, rangeIndex) => <i key={rangeIndex} style={{ left: `${clampChartValue(range.from, 0, max)}%`, width: `${Math.max(0, clampChartValue(range.to, 0, max) - clampChartValue(range.from, 0, max))}%`, background: range.color ?? `color-mix(in srgb, ${OPS_CHART_PALETTE[rangeIndex % OPS_CHART_PALETTE.length]} 28%, var(--ops-chart-surface-muted, #eef5ed))` }} title={range.label} />)}
          <span style={{ width: `${clampChartValue(item.value, 0, max)}%` }} /><em style={{ left: `${clampChartValue(item.target, 0, max)}%` }} />
        </div>{item.detail && <small>{item.detail}</small>}
      </div>)}
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
