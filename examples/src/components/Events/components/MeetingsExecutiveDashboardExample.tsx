import { MetricCard, OpsDonutChartCard, OpsHorizontalBarChartCard, OpsLineChartCard } from "@simplishelf/opscards";
import type { EventsCalendarEventData } from "@simplishelf/opscards";
import { buildMeetingsDashboardData } from "../data/meetings-dashboard-data";

export interface MeetingsExecutiveDashboardExampleProps {
  events: readonly EventsCalendarEventData[];
}

export default function MeetingsExecutiveDashboardExample({
  events,
}: MeetingsExecutiveDashboardExampleProps): JSX.Element {
  const dashboard = buildMeetingsDashboardData(events);

  return (
    <div style={{ display: "grid", width: "100%", minWidth: 0, gap: 18 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0, color: "#20362b", fontSize: 22, fontWeight: 750 }}>Meetings at a glance</h2>
          <p style={{ margin: "5px 0 0", color: "#6b7d72", fontSize: 14 }}>{dashboard.referenceLabel} · Track scheduling patterns and invitation follow-up.</p>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 12 }}>
        {dashboard.metrics.map((metric) => <MetricCard key={metric.id} data={metric} />)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", alignItems: "start", gap: 16 }}>
        <OpsHorizontalBarChartCard data={dashboard.categoryMix} />
        <OpsHorizontalBarChartCard data={dashboard.meetingTimes} />
        <OpsLineChartCard data={dashboard.weeklyVolume} />
        <OpsDonutChartCard data={dashboard.responseMix} />
      </div>
    </div>
  );
}
