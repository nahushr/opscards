import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import type { MetricSloCardData } from "./metricsTypes";

export type MetricSloCardProps = OpsCardProps<MetricSloCardData>;

/** Service-level objective card with availability, remaining budget, and burn. */
export function MetricSloCard({ data, ...props }: MetricSloCardProps): JSX.Element {
  const achieved = data.availability >= data.objective;
  const budget = Math.min(100, Math.max(0, data.errorBudgetRemaining));
  const burnTone = data.burnRate >= 2 ? "critical" : data.burnRate >= 1 ? "warning" : "success";
  return <CardFrame data={data} variant="metric-slo" ariaLabel={`${data.serviceLabel} availability ${data.availability} percent against ${data.objective} percent objective`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Service-level objective</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className={`ops-kpi__status ops-kpi__status--${achieved ? "success" : "critical"}`}>{achieved ? "Objective met" : "Below objective"}</span></div>
    <div className="ops-kpi-slo__service"><strong>{data.serviceLabel}</strong><span>{data.windowLabel}</span></div>
    <div className="ops-kpi-slo__availability"><strong>{data.availability.toFixed(3)}%</strong><span>availability</span><small>Objective {data.objective.toFixed(2)}%</small></div>
    <div className="ops-kpi-slo__budget"><div><span>Error budget remaining</span><strong>{budget.toFixed(0)}%</strong></div><div className="ops-kpi-slo__track"><span style={{ width: `${budget}%` }} /></div></div>
    <div className="ops-kpi-slo__footer"><span>Burn rate <b className={`ops-kpi__status--${burnTone}`}>{data.burnRate.toFixed(2)}×</b></span>{data.incidents !== undefined && <span>{data.incidents} incidents</span>}</div>
    {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
  </CardFrame>;
}
