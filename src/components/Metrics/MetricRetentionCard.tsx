import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import type { MetricRetentionCardData } from "./metricsTypes";

export type MetricRetentionCardProps = OpsCardProps<MetricRetentionCardData>;

/** Cohort retention heatmap with caller-defined periods and percentages. */
export function MetricRetentionCard({ data, ...props }: MetricRetentionCardProps): JSX.Element {
  const cohorts = data.cohorts;
  const colorFor = (value: number | null) => {
    if (value === null || !Number.isFinite(value)) return "#f3f5f3";
    const alpha = 0.08 + Math.min(100, Math.max(0, value)) / 100 * 0.82;
    return `rgba(35, 132, 81, ${alpha})`;
  };
  return <CardFrame data={data} variant="metric-retention" ariaLabel={`${data.title} cohort retention heatmap`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Cohort analysis</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className="ops-kpi__count">{cohorts.length} cohorts</span></div>
    {data.subtitle && <p className="ops-kpi__detail">{data.subtitle}</p>}
    <div className="ops-kpi-retention__scroll"><table className="ops-kpi-retention__table"><thead><tr><th scope="col">Cohort</th>{data.periods.map((period) => <th key={period} scope="col">{period}</th>)}</tr></thead><tbody>{cohorts.map((cohort) => <tr key={cohort.id ?? cohort.label}><th scope="row">{cohort.label}</th>{data.periods.map((period, index) => { const value = cohort.values[index] ?? null; return <td key={`${cohort.label}-${period}`} style={{ backgroundColor: colorFor(value), color: (value ?? 0) >= 55 ? "#fff" : "#526156" }} aria-label={`${cohort.label}, ${period}, ${value === null ? "no data" : `${value}%`}`}>{value === null ? "—" : `${value}%`}</td>; })}</tr>)}</tbody></table></div>
    <div className="ops-kpi-retention__legend"><span>Lower retention</span><i /><i /><i /><i /><span>Higher retention</span></div>
    {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
  </CardFrame>;
}
