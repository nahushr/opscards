import type { ComponentDoc } from "../../../types";

export const viewEventDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-event-details",
  name: "ViewEventDetails",
  description: "Read-only event view with event details, schedule, bordered HTML description and internal notes, invitee grids, and an audit trail.",
  tags: ["Events", "Details", "Read-only", "Schedule"],
  props: [
    { name: "data", type: "ViewEventDetailsData", required: true, description: "Event fields matching CalendarEventDraft." },
    { name: "userRows / userGroupRows", type: "readonly GridValidRowModel[]", required: false, description: "User and group directory rows. The component filters these to selected IDs and displays them in the same read-only UsersGrid and UserGroupGrid used by the form." },
    { name: "eventTypes / priorities", type: "readonly CalendarEventOption[]", required: false, description: "Optional host options that map stored values such as WORKSHOP and HIGH to display labels." },
    { name: "labels", type: "Partial<ViewEventDetailsLabels>", required: false, description: "Overrides for each master card, field, empty state, and boolean value." },
    { name: "auditLabels", type: "AuditTrailCardLabels", required: false, description: "Labels for the shared created and modified audit trail card." },
    { name: "icons", type: "ViewEventDetailsIcons", required: false, description: "Optional card and invite section icon overrides supplied as semantic icon names or React nodes." },
    { name: "className / style / disabledBgCard / testId", type: "string / CSSProperties / boolean / string", required: false, description: "Root layout, card background, and test selector options." },
  ],
  dataSchema: {
    name: "ViewEventDetailsData and ViewEventDetailsProps",
    description: "The view renders event details, schedule, bordered sanitized HTML description, invited users and groups, internal notes, and the shared audit trail as read-only master cards.",
    typescriptInterface: `export interface ViewEventDetailsData extends CalendarEventDraft, OpsAuditMetadata { responseStatus?: EventsCalendarResponseStatus; }
export interface CalendarEventDraft {
  eventName: string; eventType: string; priorityStatus: string;
  startDateTime: string; endDateTime: string; timeZone: string;
  location: string; description: string; notes: string;
  color: string; colorLabel: string; allDay: boolean;
  userIds: (string | number)[]; userGroupIds: (string | number)[];
}
export interface OpsAuditMetadata {
  createdBy?: GridAuditActor | string | null; createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null; modifiedAt?: string | number | Date | null;
}
export type EventsCalendarResponseStatus = "pending" | "maybe" | "accepted" | "declined";
export interface ViewEventDetailsProps {
  data: ViewEventDetailsData;
  userRows?: readonly GridValidRowModel[];
  userGroupRows?: readonly GridValidRowModel[];
  eventTypes?: readonly CalendarEventOption[];
  priorities?: readonly CalendarEventOption[];
  labels?: Partial<ViewEventDetailsLabels>;
  auditLabels?: AuditTrailCardLabels;
  icons?: ViewEventDetailsIcons;
  className?: string; style?: CSSProperties;
  testId?: string; disabledBgCard?: boolean;
}`,
    fields: [
      { name: "data.eventName / eventType / priorityStatus / location", type: "string", required: true, description: "The event identity values rendered in the first master card." },
      { name: "data.startDateTime / endDateTime / timeZone / allDay", type: "string / boolean", required: true, description: "Schedule values displayed in the schedule and appearance card." },
      { name: "data.color / colorLabel", type: "string", required: true, description: "Calendar color value and its visible label." },
      { name: "data.description / notes", type: "string", required: true, description: "Agenda content and internal notes as HTML. Both values are sanitized before rendering inside bordered content panels." },
      { name: "data.userIds / userGroupIds", type: "(string | number)[]", required: true, description: "Selected directory IDs used to filter userRows and userGroupRows before rendering the read-only grids." },
      { name: "data.responseStatus", type: "EventsCalendarResponseStatus", required: false, description: "Current Yes, Maybe, or No response, shown with the event details." },
      { name: "data.createdBy / createdAt / modifiedBy / modifiedAt", type: "OpsAuditMetadata", required: false, description: "Optional audit values displayed by the shared AuditTrailCard after internal notes." },
    ],
  },
};
