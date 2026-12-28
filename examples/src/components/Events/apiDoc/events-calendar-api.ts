import type { ComponentDoc } from "../../../types";

export const eventsCalendarApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "events-calendar-card",
  name: "EventsCalendarCard",
  description: "Responsive calendar for complete host supplied events, with pending, maybe, accepted, and declined response states styled consistently in every calendar view.",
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
    description: "Calendar event records include the details, schedule, notes, invitees, response state, and audit values displayed by the event details modal.",
    typescriptInterface: `export type EventsCalendarResponseStatus = "pending" | "maybe" | "accepted" | "declined";\nexport interface EventsCalendarEventData extends OpsAuditMetadata {\n  id: string; title: string; startAt: string; endAt: string;\n  allDay?: boolean; description?: string; notes?: string; location?: string;\n  category?: string; color?: string; colorLabel?: string; priorityStatus?: string;\n  timeZone?: string; responseStatus?: EventsCalendarResponseStatus;\n  userIds?: readonly (string | number)[]; userGroupIds?: readonly (string | number)[];\n}\nexport interface EventsCalendarCardData {\n  title?: string; description?: string; events: readonly EventsCalendarEventData[];\n  initialDate?: string; initialView?: EventsCalendarView;\n}`,
    fields: [
      { name: "events", type: "readonly EventsCalendarEventData[]", required: true, description: "Scheduled records displayed across calendar views." },
      { name: "startAt / endAt", type: "string", required: true, description: "Date-time strings for the event start and end." },
      { name: "category / color", type: "string", required: false, description: "Optional event category and individual calendar color." },
      { name: "responseStatus", type: "EventsCalendarResponseStatus", required: false, description: "Controls calendar styling: pending, maybe, and declined are outlined; maybe adds a question mark; declined adds a strike-through; accepted is filled." },
      { name: "notes / priorityStatus / timeZone / colorLabel", type: "string", required: false, description: "Internal notes and display settings passed through to ViewEventDetails." },
      { name: "userIds / userGroupIds", type: "readonly (string | number)[]", required: false, description: "Optional invited user and group IDs displayed in the read-only invitee grids when the event is opened." },
      { name: "location / description", type: "string", required: false, description: "Optional event context shown in the event tooltip." },
      { name: "createdBy / createdAt / modifiedBy / modifiedAt", type: "OpsAuditMetadata", required: false, description: "Optional audit values displayed in the event details modal." },
      { name: "initialDate / initialView", type: "string / EventsCalendarView", required: false, description: "Initial visible date and calendar view." },
    ],
  },
};
