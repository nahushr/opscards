import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { OPS_CHART_PALETTE } from "./utils";
import type { OpsTimelineChartData } from "./types";

export type OpsTimelineChartCardProps = OpsCardProps<OpsTimelineChartData>;
const normalize = (value: number) => Math.max(0, Math.min(100, value));

/** Lane-based project timeline for release plans, operational windows, and work schedules. */
export function OpsTimelineChartCard({ data, ...props }: OpsTimelineChartCardProps): JSX.Element {
  const lanes = data.lanes.filter((lane) => lane.items.length > 0);
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {lanes.length ? <div className="ops-chart-card__custom ops-chart-card__timeline" style={{ minHeight: data.height ?? 270 }}>
      <div className="ops-chart-card__timeline-axis"><span>{data.startLabel}</span><span>{data.endLabel}</span></div>
      {lanes.map((lane, laneIndex) => <div className="ops-chart-card__timeline-lane" key={`${lane.label}-${laneIndex}`}><strong>{lane.label}</strong><div className="ops-chart-card__timeline-track">{[25, 50, 75].map((tick) => <i className="ops-chart-card__timeline-tick" key={tick} style={{ left: `${tick}%` }} />)}{lane.items.map((item, itemIndex) => { const start = normalize(item.start); const end = normalize(item.end); return <span className="ops-chart-card__timeline-bar" key={`${item.label}-${itemIndex}`} style={{ left: `${start}%`, width: `${Math.max(1, end - start)}%`, background: item.color ?? OPS_CHART_PALETTE[(laneIndex + itemIndex) % OPS_CHART_PALETTE.length] }} title={`${item.label} · ${start}%–${end}%`}>{item.label}</span>; })}</div></div>)}
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
