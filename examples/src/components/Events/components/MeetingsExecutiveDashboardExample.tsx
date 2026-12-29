import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import { MetricCard, OpsDonutChartCard, OpsHorizontalBarChartCard, OpsLineChartCard } from "@simplishelf/opscards";
import { ProductDetailsCard } from "@simplishelf/opscards";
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
    <div style={{ width: "100%", maxWidth: "none", minWidth: 0, alignSelf: "stretch" }}>
      <ProductDetailsCard
        testId="meetings-executive-dashboard"
        title="Meetings at a glance"
        subtitle={`${dashboard.referenceLabel} · Scheduling patterns and invitation follow-up.`}
        icon={<EventNoteOutlinedIcon />}
      >
        <div style={{ display: "grid", width: "100%", minWidth: 0, gap: 18 }}>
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
      </ProductDetailsCard>
    </div>
  );
}
