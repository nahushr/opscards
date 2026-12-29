import type {
  EventsCalendarEventData,
  EventsCalendarResponseStatus,
  MetricCardData,
  OpsCartesianChartData,
  OpsDonutChartData,
} from "@simplishelf/opscards";

export interface MeetingsDashboardData {
  referenceLabel: string;
  metrics: MetricCardData[];
  categoryMix: OpsCartesianChartData;
  meetingTimes: OpsCartesianChartData;
  weeklyVolume: OpsCartesianChartData;
  responseMix: OpsDonutChartData;
}

const chartLabels = {
  chartAriaTemplate: "{title} chart",
  emptyStateTitle: "No meeting data",
  emptyStateDescription: "Add scheduled meetings to see this breakdown.",
  trendAriaTemplate: "{title} trend",
  trendComparisonTemplate: "{change} vs previous period",
  breakdownAriaTemplate: "{title} breakdown",
};

const weekStartsAt = new Date(2026, 11, 14);
const weekEndsAt = new Date(2026, 11, 21);
const monthStartsAt = new Date(2026, 11, 1);
const monthEndsAt = new Date(2027, 0, 1);
const yearStartsAt = new Date(2026, 0, 1);
const yearEndsAt = new Date(2027, 0, 1);

function dateValue(value: string): number {
  return new Date(value).getTime();
}

function countStartingBetween(events: readonly EventsCalendarEventData[], start: Date, end: Date): number {
  return events.filter((event) => {
    const startAt = dateValue(event.startAt);
    return startAt >= start.getTime() && startAt < end.getTime();
  }).length;
}

function getLocalStartHour(event: EventsCalendarEventData): number {
  return new Date(event.startAt).getHours();
}

function getStartTimeWindow(event: EventsCalendarEventData): string {
  if (event.allDay) return "All day";
  const hour = getLocalStartHour(event);
  if (hour < 10) return "Before 10 AM";
  if (hour < 12) return "10 AM–Noon";
  if (hour < 14) return "Noon–2 PM";
  if (hour < 17) return "2–5 PM";
  return "After 5 PM";
}

function countsBy<T extends string>(events: readonly EventsCalendarEventData[], getKey: (event: EventsCalendarEventData) => T): Map<T, number> {
  const counts = new Map<T, number>();
  for (const event of events) {
    const key = getKey(event);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function averageMeetingMinutes(events: readonly EventsCalendarEventData[]): number {
  const timedEvents = events.filter((event) => !event.allDay);
  if (!timedEvents.length) return 0;
  const totalMinutes = timedEvents.reduce((total, event) => total + Math.max(0, (dateValue(event.endAt) - dateValue(event.startAt)) / 60_000), 0);
  return Math.round(totalMinutes / timedEvents.length);
}

export function buildMeetingsDashboardData(events: readonly EventsCalendarEventData[]): MeetingsDashboardData {
  const weekEvents = countStartingBetween(events, weekStartsAt, weekEndsAt);
  const monthEvents = countStartingBetween(events, monthStartsAt, monthEndsAt);
  const yearEvents = countStartingBetween(events, yearStartsAt, yearEndsAt);
  const pendingResponses = events.filter((event) => !event.responseStatus || event.responseStatus === "pending").length;
  const acceptedResponses = events.filter((event) => event.responseStatus === "accepted").length;
  const categories = countsBy(events, (event) => event.category?.trim() || "Uncategorized");
  const timeWindows = countsBy(events, getStartTimeWindow);
  const responseCounts = countsBy<EventsCalendarResponseStatus>(events, (event) => event.responseStatus ?? "pending");
  const weekRanges = [
    { label: "Dec 1–6", start: new Date(2026, 11, 1), end: new Date(2026, 11, 7) },
    { label: "Dec 7–13", start: new Date(2026, 11, 7), end: new Date(2026, 11, 14) },
    { label: "Dec 14–20", start: weekStartsAt, end: weekEndsAt },
    { label: "Dec 21–27", start: weekEndsAt, end: new Date(2026, 11, 28) },
    { label: "Dec 28–31", start: new Date(2026, 11, 28), end: monthEndsAt },
  ];
  const categoryEntries = [...categories.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const leadingCategories = categoryEntries.slice(0, 6);
  const otherCategoryTotal = categoryEntries.slice(6).reduce((total, [, count]) => total + count, 0);
  if (otherCategoryTotal > 0) leadingCategories.push(["Other categories", otherCategoryTotal]);
  const timeOrder = ["Before 10 AM", "10 AM–Noon", "Noon–2 PM", "2–5 PM", "After 5 PM", "All day"];
  const averageMinutes = averageMeetingMinutes(events);
  const responseLabels: Record<EventsCalendarResponseStatus, string> = {
    accepted: "Accepted",
    maybe: "Maybe",
    pending: "Pending",
    declined: "Declined",
  };

  return {
    referenceLabel: "Sample calendar · December 2026",
    metrics: [
      { id: "meetings-this-week", label: "Meetings this week", value: weekEvents, format: "number", iconName: "orders", comparisonLabel: "Dec 14–20", detail: "Scheduled to start this week" },
      { id: "meetings-this-month", label: "Meetings this month", value: monthEvents, format: "number", iconName: "customers", comparisonLabel: "December 2026", detail: "All scheduled events this month" },
      { id: "meetings-this-year", label: "Meetings this year", value: yearEvents, format: "number", iconName: "trend", comparisonLabel: "Calendar year 2026", detail: "Year-to-date in the sample calendar" },
      { id: "pending-responses", label: "Awaiting response", value: pendingResponses, format: "number", iconName: "inventory", detail: "Invitations without a confirmed answer" },
      { id: "accepted-meetings", label: "Accepted meetings", value: acceptedResponses, format: "number", iconName: "orders", detail: "Confirmed on the current calendar" },
      { id: "average-duration", label: "Average duration", value: averageMinutes, format: "plain", suffix: " min", iconName: "trend", detail: "Timed meetings · excludes all-day events" },
    ],
    categoryMix: {
      id: "meetings-by-category",
      title: "Most common meeting categories",
      subtitle: "Scheduled events in the sample calendar",
      labels: chartLabels,
      categories: leadingCategories.map(([category]) => category),
      series: [{ id: "meeting-count", label: "Meetings", data: leadingCategories.map(([, count]) => count), color: "#16836d" }],
      height: 320,
    },
    meetingTimes: {
      id: "meetings-by-start-time",
      title: "Common meeting start times",
      subtitle: "Start-time distribution, including all-day events",
      labels: chartLabels,
      categories: timeOrder,
      series: [{ id: "meeting-count", label: "Meetings", data: timeOrder.map((window) => timeWindows.get(window) ?? 0), color: "#477fa2" }],
      height: 280,
    },
    weeklyVolume: {
      id: "meetings-by-week",
      title: "Meeting volume by week",
      subtitle: "December scheduling cadence",
      labels: chartLabels,
      categories: ["Dec 1", "Dec 7", "Dec 14", "Dec 21", "Dec 28"],
      series: [{ id: "meeting-count", label: "Meetings", data: weekRanges.map((range) => countStartingBetween(events, range.start, range.end)), color: "#b47712" }],
      height: 280,
    },
    responseMix: {
      id: "meeting-response-mix",
      title: "Invitation response status",
      subtitle: "Follow up on pending and undecided invitations",
      labels: chartLabels,
      centerValue: String(events.length),
      centerLabel: "Events",
      segments: (["accepted", "maybe", "pending", "declined"] as const satisfies readonly EventsCalendarResponseStatus[]).map((status) => ({
        id: status,
        label: responseLabels[status],
        value: responseCounts.get(status) ?? 0,
        color: status === "accepted" ? "#16836d" : status === "maybe" ? "#d59a45" : status === "pending" ? "#477fa2" : "#b85c5c",
      })),
      height: 280,
    },
  };
}
