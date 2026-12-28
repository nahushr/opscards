import { useState, type ReactNode } from "react";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import HelpOutlineRoundedIcon from "@mui/icons-material/HelpOutlineRounded";
import HighlightOffRoundedIcon from "@mui/icons-material/HighlightOffRounded";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import {
  CalendarEventFormCard,
  OpsModal,
  ViewEventDetails,
  toast,
  type CalendarEventDraft,
  type EventsCalendarCardProps,
  type EventsCalendarEventData,
  type EventsCalendarResponseStatus,
  type EventsCalendarSlotSelection,
  type ViewEventDetailsData,
} from "@simplishelf/opscards";
import { calendarEventFormProps, viewEventDetailsProps } from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export interface EventsCalendarShowcaseState {
  calendarProps: EventsCalendarCardProps;
  dialogs: ReactNode;
}

function toViewEventDetailsData(event: EventsCalendarEventData): ViewEventDetailsData {
  return {
    eventName: event.title,
    eventType: event.category ?? "",
    priorityStatus: event.priorityStatus ?? "",
    startDateTime: event.startAt,
    endDateTime: event.endAt,
    timeZone: event.timeZone ?? calendarEventFormProps.initialEvent?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    location: event.location ?? "",
    description: event.description ?? "",
    notes: event.notes ?? "",
    color: event.color ?? "#087f70",
    colorLabel: event.colorLabel ?? event.category ?? "",
    allDay: event.allDay ?? false,
    userIds: [...(event.userIds ?? [])],
    userGroupIds: [...(event.userGroupIds ?? [])],
    responseStatus: event.responseStatus ?? "pending",
    createdBy: event.createdBy,
    createdAt: event.createdAt,
    modifiedBy: event.modifiedBy,
    modifiedAt: event.modifiedAt,
  };
}

function createEventFromDraft(draft: CalendarEventDraft): EventsCalendarEventData {
  const start = new Date(draft.startDateTime);
  const end = new Date(draft.endDateTime);
  const createdAt = new Date().toISOString();
  return {
    id: `evt-${Date.now()}`,
    title: draft.eventName.trim() || "Untitled event",
    startAt: Number.isNaN(start.getTime()) ? createdAt : start.toISOString(),
    endAt: Number.isNaN(end.getTime()) ? new Date(Date.now() + 3_600_000).toISOString() : end.toISOString(),
    allDay: draft.allDay,
    description: draft.description,
    notes: draft.notes,
    location: draft.location,
    category: draft.eventType,
    color: draft.color || "#087f70",
    colorLabel: draft.colorLabel,
    priorityStatus: draft.priorityStatus,
    timeZone: draft.timeZone,
    userIds: [...draft.userIds],
    userGroupIds: [...draft.userGroupIds],
    responseStatus: "pending",
    createdBy: "Calendar Organizer",
    createdAt,
    modifiedBy: "Calendar Organizer",
    modifiedAt: createdAt,
  };
}

export function useEventsCalendarShowcase(baseProps: EventsCalendarCardProps): EventsCalendarShowcaseState {
  const [events, setEvents] = useState<EventsCalendarEventData[]>(() => [...baseProps.data.events]);
  const [selectedEvent, setSelectedEvent] = useState<EventsCalendarEventData | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [draftSlot, setDraftSlot] = useState<Partial<CalendarEventDraft> | undefined>();

  const openCreateModal = (initial?: Partial<CalendarEventDraft>): void => {
    setDraftSlot(initial);
    setAddModalOpen(true);
  };

  const handleCreateEvent = (draft: CalendarEventDraft): void => {
    const nextEvent = createEventFromDraft(draft);
    setEvents((currentEvents) => [...currentEvents, nextEvent]);
    setAddModalOpen(false);
    toast.success(`Created event: ${nextEvent.title}`);
    logToShowcaseConsole(nextEvent, "Created calendar event");
  };

  const handleEventResponse = (responseStatus: EventsCalendarResponseStatus): void => {
    if (!selectedEvent) return;
    const updatedEvent = {
      ...selectedEvent,
      responseStatus,
      modifiedBy: "You",
      modifiedAt: new Date().toISOString(),
    };
    setEvents((currentEvents) => currentEvents.map((event) => event.id === updatedEvent.id ? updatedEvent : event));
    setSelectedEvent(updatedEvent);
    logToShowcaseConsole({ eventId: updatedEvent.id, title: updatedEvent.title, responseStatus }, "Updated event response");
  };

  const responseActions = selectedEvent ? (
    <div className="ops-events-calendar-response-actions">
      <div className="ops-events-calendar-response-actions__summary">
        <span className="ops-events-calendar-response-actions__eyebrow">Your response</span>
        <span className={`ops-events-calendar-response-actions__status ops-events-calendar-response-actions__status--${selectedEvent.responseStatus ?? "pending"}`}>
          {selectedEvent.responseStatus === "accepted"
            ? "Accepted"
            : selectedEvent.responseStatus === "maybe"
              ? "Maybe"
              : selectedEvent.responseStatus === "declined"
                ? "Declined"
                : "No response yet"}
        </span>
        <span className="ops-events-calendar-response-actions__hint">You can change your response any time.</span>
      </div>
      <div className="ops-events-calendar-response-actions__options" role="group" aria-label="Change your event response">
        {([
          ["accepted", "Accept", CheckCircleOutlineRoundedIcon],
          ["maybe", "Maybe", HelpOutlineRoundedIcon],
          ["declined", "Decline", HighlightOffRoundedIcon],
        ] as const).map(([response, label, Icon]) => {
          const isActive = selectedEvent.responseStatus === response;
          return (
            <button
              key={response}
              type="button"
              className={`ops-events-calendar-response-actions__button ops-events-calendar-response-actions__button--${response}${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              aria-label={`${isActive ? "Current response:" : "Change response to"} ${label}`}
              onClick={() => handleEventResponse(response)}
            >
              <Icon aria-hidden="true" fontSize="small" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  ) : undefined;

  const calendarProps: EventsCalendarCardProps = {
    ...baseProps,
    data: { ...baseProps.data, events },
    onAddEvent: () => openCreateModal({
      eventName: "",
      location: "",
      description: "",
      startDateTime: "2026-12-16T10:00",
      endDateTime: "2026-12-16T11:00",
    }),
    onEventSelect: (event) => {
      setSelectedEvent(event);
      logToShowcaseConsole(event, "Selected calendar event");
    },
    onSlotSelect: (slot: EventsCalendarSlotSelection) => {
      logToShowcaseConsole(slot, "Selected calendar time");
      openCreateModal({
        eventName: "",
        startDateTime: slot.startAt.slice(0, 16),
        endDateTime: slot.endAt.slice(0, 16),
      });
    },
    onDateChange: (date) => logToShowcaseConsole(date.toISOString(), "Calendar date changed"),
    onViewChange: (view) => logToShowcaseConsole(view, "Calendar view changed"),
  };

  return {
    calendarProps,
    dialogs: (
      <>
        <OpsModal
          open={Boolean(selectedEvent)}
          onClose={() => setSelectedEvent(null)}
          closeButtonLabel="Close"
          title={selectedEvent?.title ?? "Event details"}
          subtitle={selectedEvent?.category ? `${selectedEvent.category} event` : undefined}
          maxWidth="lg"
          fullWidth
          actions={responseActions}
        >
          {selectedEvent && (
            <div style={{ padding: 20, maxHeight: "76vh", overflowY: "auto" }}>
              <ViewEventDetails
                {...viewEventDetailsProps}
                data={toViewEventDetailsData(selectedEvent)}
                testId="events-calendar-selected-event-view"
              />
            </div>
          )}
        </OpsModal>

        <OpsModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          closeButtonLabel="Close"
          title="Add event"
          subtitle="Create a new event and place it directly on the calendar."
          maxWidth={false}
          fullWidth
          PaperProps={{
            style: {
              width: "90vw",
              maxWidth: "90vw",
              height: "90dvh",
              maxHeight: "90dvh",
            },
          }}
          actions={(
            <button
              type="submit"
              form="events-calendar-create-form"
              className="ops-events-calendar-card__add-btn"
            >
              <EventAvailableOutlinedIcon aria-hidden="true" fontSize="small" />
              Create event
            </button>
          )}
        >
          <div style={{ padding: 20, flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>
            <CalendarEventFormCard
              {...calendarEventFormProps}
              formId="events-calendar-create-form"
              hideFooter
              initialEvent={{ ...calendarEventFormProps.initialEvent, ...draftSlot }}
              mode="create"
              onSubmit={handleCreateEvent}
            />
          </div>
        </OpsModal>
      </>
    ),
  };
}
