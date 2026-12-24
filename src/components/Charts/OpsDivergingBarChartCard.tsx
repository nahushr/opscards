import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsDivergingBarChartData } from "./types";

export type OpsDivergingBarChartCardProps = OpsCardProps<OpsDivergingBarChartData>;

/** Values extend left or right from a shared zero baseline for variance analysis. */
export function OpsDivergingBarChartCard({ data, ...props }: OpsDivergingBarChartCardProps): JSX.Element {
  const items = data.items.filter((item) => Number.isFinite(item.value)); const extent = Math.max(1, ...items.map(({ value }) => Math.abs(value)));
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {items.length ? <div className="ops-chart-card__custom ops-chart-card__diverging" style={{ minHeight: data.height ?? 260 }}>
      {items.map((item, index) => { const width = Math.abs(item.value) / extent * 48; const positive = item.value >= 0; return <div className="ops-chart-card__diverging-row" key={`${item.label}-${index}`}><strong>{item.label}</strong><div className="ops-chart-card__diverging-track"><span className="ops-chart-card__diverging-zero" /><i className={positive ? "is-positive" : "is-negative"} style={{ left: positive ? "50%" : `${50 - width}%`, width: `${width}%`, background: item.color ?? (positive ? OPS_CHART_PALETTE[0] : OPS_CHART_PALETTE[3]) }} /><b className={positive ? "is-positive" : "is-negative"} style={{ left: positive ? `${50 + width}%` : `${50 - width}%` }}>{formatOpsChartValue(item.value, data)}</b></div>{item.detail && <small>{item.detail}</small>}</div>; })}
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
