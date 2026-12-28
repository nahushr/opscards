import type {
  CalendarEventColorOption,
  CalendarEventFormCardProps,
  CalendarEventFormLabels,
  CalendarEventInviteGroup,
  CalendarEventInvitee,
  CalendarEventOption,
} from "@simplishelf/opscards";
import { fetchUsers } from "../../../mockservices/mockUserService";
import { fetchUserGroups } from "../../../mockservices/mockUserGroupService";

const sampleInvitees: CalendarEventInvitee[] = [
  { id: 101, name: "Elena Rostova", email: "elena.rostova@simplishelf.com", detail: "Procurement" },
  { id: 102, name: "Marcus Lee", email: "marcus.lee@simplishelf.com", detail: "Fulfillment" },
  { id: 103, name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com", detail: "Operations" },
  { id: 104, name: "Priya Shah", email: "priya.shah@simplishelf.com", detail: "Customer success" },
  { id: 105, name: "Jonah Kim", email: "jonah.kim@simplishelf.com", detail: "Inventory" },
];

const sampleInviteGroups: CalendarEventInviteGroup[] = [
  { id: 201, name: "Fulfillment leadership", memberCount: 8 },
  { id: 202, name: "North America operations", memberCount: 24 },
  { id: 203, name: "Product launch team", memberCount: 12 },
];

const calendarEventTypes: CalendarEventOption[] = [
  { value: "MEETING", label: "Meeting" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "TRAINING", label: "Training" },
  { value: "SOCIAL", label: "Social" },
  { value: "OTHER", label: "Other" },
];

const calendarEventPriorities: CalendarEventOption[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const calendarTimeZones: CalendarEventOption[] = [
  { value: "America/New_York", label: "America/New York" },
  { value: "America/Chicago", label: "America/Chicago" },
  { value: "America/Denver", label: "America/Denver" },
  { value: "America/Los_Angeles", label: "America/Los Angeles" },
  { value: "America/Toronto", label: "America/Toronto" },
  { value: "Europe/London", label: "Europe/London" },
  { value: "Europe/Paris", label: "Europe/Paris" },
  { value: "Asia/Kolkata", label: "Asia/Kolkata" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo" },
  { value: "Australia/Sydney", label: "Australia/Sydney" },
  { value: "UTC", label: "UTC" },
];

const calendarColors: CalendarEventColorOption[] = [
  { label: "Green", value: "#168253" },
  { label: "Teal", value: "#0f766e" },
  { label: "Blue", value: "#3478b8" },
  { label: "Purple", value: "#8054a6" },
  { label: "Amber", value: "#b7791f" },
  { label: "Rose", value: "#c05252" },
];

const calendarEventLabels: CalendarEventFormLabels = {
  createTitle: "Create an event",
  editTitle: "Edit event",
  description: "Add event details, choose a time, and invite people or groups.",
  createAction: "Create event",
  editAction: "Save changes",
  cancelAction: "Cancel",
  eventDetailsHeading: "Event details",
  eventTitle: "Event title",
  eventTitlePlaceholder: "e.g. Product launch planning",
  type: "Type",
  priority: "Priority",
  allDay: "All-day event",
  starts: "Starts",
  ends: "Ends",
  timeZone: "Timezone",
  location: "Location or meeting link",
  locationPlaceholder: "Room, address, or video link",
  eventDescription: "Description",
  eventDescriptionPlaceholder: "What should attendees know?",
  privateNotes: "Internal notes",
  privateNotesPlaceholder: "Private event notes and preparation details",
  calendarColor: "Calendar color",
  invitePeople: "Invite people",
  selectedCountTemplate: "{count} selected",
  peopleSearch: "Search people",
  peopleSearchPlaceholder: "Search by name or email",
  selectedInvitees: "Selected invitees",
  matchingPeople: "Matching people",
  noMatchingPeople: "No matching people.",
  inviteesUnavailable: "Pass an invitee list to enable attendee selection.",
  availableToInvite: "Available to invite",
  inviteGroups: "Invite groups",
  userGroup: "User group",
  groupMemberCountTemplate: "{count} members",
  errorMissingTitle: "Add an event title before saving.",
  errorInvalidTimeRange: "The end time must be after the start time.",
  errorSavingEvent: "The event could not be saved. Try again.",
  toastEventCreated: "Event created",
  toastEventUpdated: "Event changes saved",
  toastEventSaveFailed: "The event could not be saved",
  saving: "Saving…",
};

export const calendarEventFormProps: Omit<CalendarEventFormCardProps, "onSubmit" | "onCancel"> = {
  initialEvent: {
    eventName: "Q4 fulfillment planning",
    eventType: "WORKSHOP",
    priorityStatus: "HIGH",
    startDateTime: "2026-11-25T09:00",
    endDateTime: "2026-11-25T10:00",
    timeZone: "America/New_York",
    location: "Northstar HQ · Conference room 4A",
    description: "Review seasonal shipping volume and pickup coverage.",
    color: calendarColors[0].value,
    colorLabel: calendarColors[0].label,
  },
  invitees: sampleInvitees,
  inviteGroups: sampleInviteGroups,
  userRows: fetchUsers({ start: 0, end: 100 }),
  userGroupRows: fetchUserGroups(0, 100),
  labels: calendarEventLabels,
  eventTypes: calendarEventTypes,
  priorities: calendarEventPriorities,
  timeZoneOptions: calendarTimeZones,
  colors: calendarColors,
  mode: "create",
  showNotes: true,
};
