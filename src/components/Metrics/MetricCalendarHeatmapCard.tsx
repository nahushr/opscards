import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import type { MetricCalendarHeatmapCardData } from "./metricsTypes";

export type MetricCalendarHeatmapCardProps = OpsCardProps<MetricCalendarHeatmapCardData>;

/** Date activity heatmap for orders, incidents, visits, or support volume. */
export function MetricCalendarHeatmapCard({ data, ...props }: MetricCalendarHeatmapCardProps): JSX.Element {
  const values = data.days.map((day) => Math.max(0, day.value));
  const max = Math.max(1, ...values);
  const ordered = [...data.days].sort((a, b) => a.date.localeCompare(b.date));
  const firstOffset = ordered[0] ? (new Date(`${ordered[0].date}T00:00:00`).getDay() + 6) % 7 : 0;
  const peak = ordered.reduce<(typeof ordered)[number] | undefined>((best, day) => !best || day.value > best.value ? day : best, undefined);
  return <CardFrame data={data} variant="metric-calendar" ariaLabel={`${data.title} activity calendar`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Activity calendar</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className="ops-kpi__count">{ordered.length} days</span></div>
    {data.subtitle && <p className="ops-kpi__detail">{data.subtitle}</p>}
    <div className="ops-kpi-calendar__weekdays" aria-hidden="true">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
    <div className="ops-kpi-calendar__grid" role="grid" aria-label={`${data.title} by day`}>
      {Array.from({ length: firstOffset }, (_, index) => <span key={`blank-${index}`} className="ops-kpi-calendar__blank" aria-hidden="true" />)}
      {ordered.map((day) => { const intensity = day.value / max; return <span key={day.date} role="gridcell" aria-label={`${day.date}: ${day.value}${day.label ? `, ${day.label}` : ""}`} title={`${day.date} · ${day.value}${day.label ? ` · ${day.label}` : ""}`} style={{ backgroundColor: day.value === 0 ? (data.emptyColor ?? "#f0f3f0") : data.color ?? "#278356", opacity: day.value === 0 ? 1 : 0.18 + intensity * 0.82 }} />; })}
    </div>
    <div className="ops-kpi-calendar__legend"><span>Less</span><i /><i /><i /><i /><span>More</span></div>
    <div className="ops-kpi__footer"><span>{ordered.reduce((sum, day) => sum + day.value, 0).toLocaleString()} total events</span>{peak && <span>Peak {peak.date} · {peak.value}</span>}</div>
    {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
  </CardFrame>;
}
