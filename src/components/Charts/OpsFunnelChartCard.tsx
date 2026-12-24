import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsFunnelChartData } from "./types";

export type OpsFunnelChartCardProps = OpsCardProps<OpsFunnelChartData>;

/** Ordered funnel for conversion, fulfillment, and other stepwise processes. */
export function OpsFunnelChartCard({ data, ...props }: OpsFunnelChartCardProps): JSX.Element {
  const stages = data.stages.filter((stage) => Number.isFinite(stage.value) && stage.value >= 0);
  const max = Math.max(0, ...stages.map(({ value }) => value));
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {stages.length ? <div className="ops-chart-card__custom ops-chart-card__funnel" style={{ minHeight: data.height ?? 280 }}>
      {stages.map((stage, index) => { const prior = stages[index - 1]?.value; const retained = prior && prior > 0 ? (stage.value / prior) * 100 : null; return <div className="ops-chart-card__funnel-row" key={`${stage.label}-${index}`}>
        <div className="ops-chart-card__funnel-heading"><strong>{stage.label}</strong><b>{formatOpsChartValue(stage.value, data)}</b>{retained != null && data.labels.funnelRetentionTemplate && <small>{data.labels.funnelRetentionTemplate.replace("{percent}", retained.toFixed(1))}</small>}</div>
        <div className="ops-chart-card__funnel-track"><span style={{ width: `${max ? Math.max(1, (stage.value / max) * 100) : 0}%`, background: stage.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length] }} /></div>
        {stage.detail && <small>{stage.detail}</small>}
      </div>; })}
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
