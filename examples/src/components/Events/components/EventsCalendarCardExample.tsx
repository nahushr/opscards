import { useState } from "react";
import {
  CalendarEventFormCard,
  EventDetailsCard,
  EventsCalendarCard,
  OpsModal,
  toast,
  type CalendarEventDraft,
  type EventsCalendarEventData,
  type EventsCalendarSlotSelection,
} from "@simplishelf/opscards";
import { calendarEventFormProps } from "../../Miscellaneous";
import { eventsCalendarProps } from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function EventsCalendarCardExample(): JSX.Element {
  const [events, setEvents] = useState<EventsCalendarEventData[]>([...eventsCalendarProps.data.events]);
  const [selectedEvent, setSelectedEvent] = useState<EventsCalendarEventData | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [draftSlot, setDraftSlot] = useState<Partial<CalendarEventDraft> | undefined>(undefined);

  const openCreateModal = (initial?: Partial<CalendarEventDraft>) => {
    setDraftSlot(initial);
    setAddModalOpen(true);
  };

  const handleSlotSelect = (slot: EventsCalendarSlotSelection) => {
    logToShowcaseConsole(slot, "Selected calendar time");
    openCreateModal({
      eventName: "",
      startDateTime: slot.startAt.slice(0, 16),
      endDateTime: slot.endAt.slice(0, 16),
    });
  };

  const handleCreateEvent = (draft: CalendarEventDraft) => {
    const start = new Date(draft.startDateTime);
    const end = new Date(draft.endDateTime);
    const nextEvent: EventsCalendarEventData = {
      id: `evt-${Date.now()}`,
      title: draft.eventName.trim() || "Untitled event",
      startAt: Number.isNaN(start.getTime()) ? new Date().toISOString() : start.toISOString(),
      endAt: Number.isNaN(end.getTime()) ? new Date(Date.now() + 3_600_000).toISOString() : end.toISOString(),
      allDay: draft.allDay,
      description: draft.description,
      location: draft.location,
      category: draft.eventType,
      color: draft.color || "#087f70",
    };
    setEvents((prev) => [...prev, nextEvent]);
    setAddModalOpen(false);
    toast.success(`Created event: ${nextEvent.title}`);
    logToShowcaseConsole(nextEvent, "Created calendar event");
  };

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <EventsCalendarCard
        data={{ ...eventsCalendarProps.data, events }}
        showHeader={false}
        addEventLabel="Add event"
        onAddEvent={() =>
          openCreateModal({
            eventName: "",
            location: "",
            description: "",
            startDateTime: "2026-12-16T10:00",
            endDateTime: "2026-12-16T11:00",
          })
        }
        onEventSelect={(event) => {
          setSelectedEvent(event);
          logToShowcaseConsole(event, "Selected calendar event");
        }}
        onSlotSelect={handleSlotSelect}
        onDateChange={(date) => logToShowcaseConsole(date.toISOString(), "Calendar date changed")}
        onViewChange={(view) => logToShowcaseConsole(view, "Calendar view changed")}
      />

      <OpsModal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        closeButtonLabel="Close"
        title={selectedEvent?.title ?? "Event details"}
        subtitle={selectedEvent?.category ? `${selectedEvent.category} event` : undefined}
        maxWidth="sm"
        fullWidth
      >
        {selectedEvent && (
          <div style={{ padding: 20 }}>
            <EventDetailsCard
              data={{
                id: selectedEvent.id,
                title: selectedEvent.title,
                description: selectedEvent.description,
                location: selectedEvent.location,
                startAt: selectedEvent.startAt,
                endAt: selectedEvent.endAt,
                status: selectedEvent.category ?? "Scheduled",
                labels: {
                  calendarStatusFallback: "Scheduled",
                  priorityTemplate: "{priority} priority",
                  organizerRoleFallback: "Organizer",
                  attendeesAriaTemplate: "{count} attendees",
                  attendeeCountTemplate: "{count} invited",
                },
              }}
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
        maxWidth="md"
        fullWidth
        actions={
          <button
            type="submit"
            form="events-calendar-create-form"
            className="ops-events-calendar-card__add-btn"
            style={{ padding: "9px 18px", fontSize: 13.5 }}
          >
            Create event
          </button>
        }
      >
        <div style={{ padding: 20, maxHeight: "74vh", overflowY: "auto" }}>
          <CalendarEventFormCard
            {...calendarEventFormProps}
            formId="events-calendar-create-form"
            hideFooter
            initialEvent={{
              ...calendarEventFormProps.initialEvent,
              ...draftSlot,
            }}
            mode="create"
            onSubmit={handleCreateEvent}
          />
        </div>
      </OpsModal>
    </div>
  );
}
