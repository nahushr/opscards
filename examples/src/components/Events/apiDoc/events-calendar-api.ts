import type { ComponentDoc } from "../../../types";

export const eventsCalendarApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "events-calendar-card",
  name: "EventsCalendarCard",
  description: "Responsive month, week, work-week, day, and agenda calendar for host supplied events, with optional event and time-slot callbacks.",
  tags: ["Events", "Calendar", "Scheduling", "Meetings"],
  props: [
    { name: "data", type: "EventsCalendarCardData", required: true, description: "Calendar title, optional description, initial date and view, and the host supplied event list." },
    { name: "labels", type: "Partial<EventsCalendarCardLabels>", required: false, description: "Overrides for navigation, view, event count, and empty state labels." },
    { name: "onEventSelect", type: "(event: EventsCalendarEventData) => void", required: false, description: "Called when a calendar event is selected." },
    { name: "onSlotSelect", type: "(slot: EventsCalendarSlotSelection) => void", required: false, description: "Called when a date or time range is selected. Enables calendar slot selection." },
    { name: "onDateChange / onViewChange", type: "(date: Date) => void / (view: EventsCalendarView) => void", required: false, description: "Reports navigation and view changes." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Host layout and test hooks." },
  ],
  dataSchema: {
    name: "EventsCalendarCardData",
    description: "Calendar event fields are supplied by the host and can represent any scheduled activity.",
    typescriptInterface: `export interface EventsCalendarEventData {\n  id: string; title: string; startAt: string; endAt: string;\n  allDay?: boolean; description?: string; location?: string;\n  category?: string; color?: string;\n}\nexport interface EventsCalendarCardData {\n  title?: string; description?: string; events: readonly EventsCalendarEventData[];\n  initialDate?: string; initialView?: EventsCalendarView;\n}`,
    fields: [
      { name: "events", type: "readonly EventsCalendarEventData[]", required: true, description: "Scheduled records displayed across calendar views." },
      { name: "startAt / endAt", type: "string", required: true, description: "Date-time strings for the event start and end." },
      { name: "category / color", type: "string", required: false, description: "Optional event category and individual calendar color." },
      { name: "location / description", type: "string", required: false, description: "Optional event context shown in the event tooltip." },
      { name: "initialDate / initialView", type: "string / EventsCalendarView", required: false, description: "Initial visible date and calendar view." },
    ],
  },
};
