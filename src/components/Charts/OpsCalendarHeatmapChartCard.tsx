import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue } from "./utils";
import type { OpsCalendarHeatmapChartData } from "./types";

export type OpsCalendarHeatmapChartCardProps = OpsCardProps<OpsCalendarHeatmapChartData>;
const DAY_MS = 86_400_000;

/** Date-aligned contribution heatmap for daily activity over a year or selected period. */
export function OpsCalendarHeatmapChartCard({ data, ...props }: OpsCalendarHeatmapChartCardProps): JSX.Element {
  const days = data.days.map((item) => ({ ...item, timestamp: Date.parse(`${item.date.slice(0, 10)}T00:00:00Z`) })).filter((item) => Number.isFinite(item.timestamp) && Number.isFinite(item.value));
  const ordered = [...days].sort((a, b) => a.timestamp - b.timestamp);
  const start = ordered[0]?.timestamp; const end = ordered[ordered.length - 1]?.timestamp;
  const weekStartsOn = data.weekStartsOn ?? 0;
  const offset = start == null ? 0 : (new Date(start).getUTCDay() - weekStartsOn + 7) % 7;
  const weeks = start == null || end == null ? 0 : Math.floor((offset + (end - start) / DAY_MS) / 7) + 1;
  const max = Math.max(1, ...ordered.map(({ value }) => value));
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {ordered.length ? <div className="ops-chart-card__custom ops-chart-card__calendar" style={{ minHeight: data.height ?? 180 }}>
      <div className="ops-chart-card__calendar-weekdays">{(weekStartsOn ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map((day) => <span key={day}>{day}</span>)}</div>
      <div className="ops-chart-card__calendar-grid" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(9px, 1fr))` }}>{ordered.map((day) => { const elapsed = Math.round((day.timestamp - (start ?? day.timestamp)) / DAY_MS); const weekday = (new Date(day.timestamp).getUTCDay() - weekStartsOn + 7) % 7; const month = new Date(day.timestamp).toLocaleDateString(data.locale ?? "en-US", { month: "short", timeZone: "UTC" }); const intensity = day.value / max; return <span key={day.date} title={`${day.date}: ${formatOpsChartValue(day.value, data)}`} aria-label={`${day.date}, ${formatOpsChartValue(day.value, data)}`} style={{ gridColumn: Math.floor((offset + elapsed) / 7) + 1, gridRow: weekday + 1, background: `color-mix(in srgb, var(--ops-chart-accent, #16836d) ${Math.round(10 + intensity * 75)}%, var(--ops-chart-surface, #fff))` }} data-month={month} />; })}</div>
      <div className="ops-chart-card__calendar-legend">{data.labels.calendarLessLabel && <span>{data.labels.calendarLessLabel}</span>}{[0, 1, 2, 3, 4].map((step) => <i key={step} style={{ background: `color-mix(in srgb, var(--ops-chart-accent, #16836d) ${12 + step * 18}%, var(--ops-chart-surface, #fff))` }} />)}{data.labels.calendarMoreLabel && <span>{data.labels.calendarMoreLabel}</span>}<strong>{data.labels.calendarDayCountTemplate?.replace("{count}", String(ordered.length)) ?? String(ordered.length)}</strong></div>
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
