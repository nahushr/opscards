import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricScorecardData, MetricTone } from "./metricsTypes";

export type MetricScorecardCardProps = OpsCardProps<MetricScorecardData>;

/** Dense multi-KPI scorecard for comparing service, inventory, or team metrics. */
export function MetricScorecardCard({ data, ...props }: MetricScorecardCardProps): JSX.Element {
  const tone = (row: MetricScorecardData["rows"][number]): MetricTone => row.status ?? (row.target === undefined ? "neutral" : (row.format === "percent" ? row.value >= row.target : row.value <= row.target) ? "success" : "warning");
  return <CardFrame data={data} variant="metric-scorecard" ariaLabel={`${data.title} scorecard with ${data.rows.length} metrics`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">KPI scorecard</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className="ops-kpi__count">{data.rows.length} indicators</span></div>
    {data.subtitle && <p className="ops-kpi__detail">{data.subtitle}</p>}
    <div className="ops-kpi-scorecard__table-wrap"><table className="ops-kpi-scorecard__table"><thead><tr><th scope="col">Measure</th><th scope="col">{data.columns?.value ?? "Current"}</th><th scope="col">{data.columns?.target ?? "Target"}</th><th scope="col">{data.columns?.status ?? "Status"}</th></tr></thead><tbody>{data.rows.map((row) => { const valueOptions = { locale: row.locale ?? data.locale, currency: row.currency, currencyDisplay: row.currencyDisplay ?? data.currencyDisplay, format: row.format }; const currentTone = tone(row); return <tr key={row.id ?? row.label}><th scope="row"><strong>{row.label}</strong>{row.detail && <small>{row.detail}</small>}</th><td>{formatMetricDisplayValue(row.value, valueOptions)}</td><td>{row.target === undefined ? "—" : formatMetricDisplayValue(row.target, valueOptions)}</td><td><span className={`ops-kpi__status ops-kpi__status--${currentTone}`}>{currentTone === "success" ? "On track" : currentTone === "critical" ? "At risk" : currentTone === "warning" ? "Watch" : "Informational"}</span></td></tr>; })}</tbody></table></div>
  </CardFrame>;
}
