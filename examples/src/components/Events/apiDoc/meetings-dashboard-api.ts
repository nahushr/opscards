import type { ComponentDoc } from "../../../types";

export const meetingsDashboardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "meetings-executive-dashboard",
  name: "MeetingsExecutiveDashboard",
  description: "Decision-focused meeting dashboard built from reusable OpsCards MetricCard and chart cards, covering week, month, year, category, start-time, volume, and invitation-response signals.",
  tags: ["Dashboard", "Meetings", "KPIs", "Scheduling", "Responses"],
  props: [
    { name: "events", type: "readonly EventsCalendarEventData[]", required: true, description: "Host supplied calendar events used to derive all KPI and chart values." },
  ],
  dataSchema: {
    name: "MeetingsExecutiveDashboardProps",
    description: "The dashboard derives metrics and chart datasets from the same event records used by the calendar.",
    typescriptInterface: `export interface MeetingsExecutiveDashboardProps {
  events: readonly EventsCalendarEventData[];
}
// Derived signals: events starting this week, month, and year; pending and accepted responses; average timed meeting duration; category mix; start-time windows; weekly volume; response mix.`,
    fields: [
      { name: "events", type: "readonly EventsCalendarEventData[]", required: true, description: "Event start/end times, category, all-day flag, and response status drive the displayed measures." },
      { name: "week / month / year", type: "derived numeric KPIs", required: false, description: "Counts events by their start time against the calendar's December 2026 sample periods." },
      { name: "category / start-time charts", type: "derived chart series", required: false, description: "Shows the common meeting categories and start-time windows." },
      { name: "response / duration", type: "derived status mix and minutes", required: false, description: "Shows invitation response distribution, pending follow-up count, accepted count, and mean duration for timed meetings." },
    ],
  },
};
