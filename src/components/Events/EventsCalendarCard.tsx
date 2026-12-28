import { useEffect, useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  addWeeks,
  format,
  getDay,
  parse,
  startOfWeek,
} from "date-fns";
import { enUS } from "date-fns/locale";
import {
  Calendar,
  dateFnsLocalizer,
  type EventProps,
  type SlotInfo,
  type View,
} from "react-big-calendar";
import type { CSSProperties, HTMLAttributes } from "react";
import type { OpsAuditMetadata } from "../../models";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date: Date) => startOfWeek(date, { weekStartsOn: 0 }),
  getDay,
  locales: { "en-US": enUS },
});

export type EventsCalendarView = "month" | "week" | "work_week" | "day" | "agenda";
export type EventsCalendarResponseStatus = "pending" | "maybe" | "accepted" | "declined";

export interface EventsCalendarEventData extends OpsAuditMetadata {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  allDay?: boolean;
  description?: string;
  notes?: string;
  location?: string;
  category?: string;
  color?: string;
  colorLabel?: string;
  priorityStatus?: string;
  timeZone?: string;
  userIds?: readonly (string | number)[];
  userGroupIds?: readonly (string | number)[];
  responseStatus?: EventsCalendarResponseStatus;
}

export interface EventsCalendarCardData {
  title?: string;
  description?: string;
  events: readonly EventsCalendarEventData[];
  initialDate?: string;
  initialView?: EventsCalendarView;
}

export interface EventsCalendarCardLabels {
  previous: string;
  today: string;
  next: string;
  month: string;
  week: string;
  workWeek: string;
  day: string;
  agenda: string;
  eventsLabel: string;
  eventCountTemplate: string;
  emptyState: string;
}

export const DEFAULT_EVENTS_CALENDAR_LABELS: EventsCalendarCardLabels = {
  previous: "Previous",
  today: "Today",
  next: "Next",
  month: "Month",
  week: "Week",
  workWeek: "Work week",
  day: "Day",
  agenda: "Agenda",
  eventsLabel: "Events",
  eventCountTemplate: "{count} scheduled",
  emptyState: "No events in this calendar yet.",
};

export interface EventsCalendarSlotSelection {
  startAt: string;
  endAt: string;
  action: SlotInfo["action"];
}

export interface EventsCalendarCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  data: EventsCalendarCardData;
  testId?: string;
  labels?: Partial<EventsCalendarCardLabels>;
  /** Hide the title, description, and icon header row when false (default true). */
  showHeader?: boolean;
  /** Optional handler to display an Add Event button in the toolbar. */
  onAddEvent?: () => void;
  /** Custom label for the Add Event button (default "Add event"). */
  addEventLabel?: string;
  onEventSelect?: (event: EventsCalendarEventData) => void;
  onSlotSelect?: (slot: EventsCalendarSlotSelection) => void;
  onDateChange?: (date: Date) => void;
  onViewChange?: (view: EventsCalendarView) => void;
}

interface CalendarEvent extends EventsCalendarEventData {
  start: Date;
  end: Date;
}

function CalendarEventContent({ event, title }: EventProps<CalendarEvent>): JSX.Element {
  const responseStatus = event.responseStatus ?? "pending";
  return (
    <span
      className={`ops-events-calendar-card__event-content ops-events-calendar-card__event-content--${responseStatus}`}
      style={{ "--ops-calendar-event-color": event.color ?? "#087f70" } as CSSProperties}
    >
      <span className="ops-events-calendar-card__event-title">{title}</span>
      {responseStatus === "maybe" && (
        <span className="ops-events-calendar-card__maybe-mark" aria-label="Maybe" title="Maybe">?</span>
      )}
    </span>
  );
}

const VIEW_OPTIONS: { value: EventsCalendarView; label: keyof EventsCalendarCardLabels }[] = [
  { value: "month", label: "month" },
  { value: "week", label: "week" },
  { value: "work_week", label: "workWeek" },
  { value: "day", label: "day" },
  { value: "agenda", label: "agenda" },
];

function getNextDate(date: Date, view: EventsCalendarView, direction: -1 | 1): Date {
  const amount = direction;
  if (view === "month") return addMonths(date, amount);
  if (view === "week" || view === "work_week") return addWeeks(date, amount);
  return addDays(date, amount);
}

function getCalendarHeading(date: Date, view: EventsCalendarView): string {
  if (view === "month") return format(date, "MMMM yyyy");
  if (view === "week" || view === "work_week") {
    const weekStart = startOfWeek(date, { weekStartsOn: 1 });
    const weekEnd = addDays(weekStart, view === "work_week" ? 4 : 6);
    return `${format(weekStart, "MMM d")} – ${format(weekEnd, "MMM d, yyyy")}`;
  }
  return format(date, "EEEE, MMMM d, yyyy");
}

function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Responsive calendar surface for host supplied events and calendar interactions. */
export function EventsCalendarCard({
  data,
  testId,
  labels: labelsOverride,
  showHeader = true,
  onAddEvent,
  addEventLabel = "Add event",
  onEventSelect,
  onSlotSelect,
  onDateChange,
  onViewChange,
  className,
  ...props
}: EventsCalendarCardProps) {
  const labels = { ...DEFAULT_EVENTS_CALENDAR_LABELS, ...labelsOverride };
  const [currentDate, setCurrentDate] = useState<Date>(() =>
    data.initialDate ? new Date(data.initialDate) : new Date(),
  );
  const [currentView, setCurrentView] = useState<EventsCalendarView>(data.initialView ?? "month");

  useEffect(() => {
    if (data.initialDate) {
      const nextDate = new Date(data.initialDate);
      if (!Number.isNaN(nextDate.getTime())) setCurrentDate(nextDate);
    }
  }, [data.initialDate]);

  useEffect(() => {
    if (data.initialView) setCurrentView(data.initialView);
  }, [data.initialView]);

  const calendarEvents = useMemo<CalendarEvent[]>(() =>
    data.events.flatMap((event) => {
      const start = new Date(event.startAt);
      const end = new Date(event.endAt);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];
      return [{ ...event, start, end }];
    }), [data.events]);

  const updateDate = (date: Date): void => {
    setCurrentDate(date);
    onDateChange?.(date);
  };

  const updateView = (view: View): void => {
    const nextView = view as EventsCalendarView;
    setCurrentView(nextView);
    onViewChange?.(nextView);
  };

  const navigate = (direction: -1 | 1): void => {
    updateDate(getNextDate(currentDate, currentView, direction));
  };

  return (
    <section
      {...props}
      className={["ops-events-calendar-card", className].filter(Boolean).join(" ")}
      data-testid={testId}
    >
      {!showHeader && onAddEvent && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <span className="ops-events-calendar-card__count">
            {interpolate(labels.eventCountTemplate, { count: calendarEvents.length })}
          </span>
          <button
            type="button"
            className="ops-events-calendar-card__add-btn"
            onClick={onAddEvent}
            data-testid={testId ? `${testId}-add-event` : "events-calendar-add-event"}
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>{addEventLabel}</span>
          </button>
        </div>
      )}

      {showHeader && (
        <header className="ops-events-calendar-card__header">
          <div className="ops-events-calendar-card__intro">
            <span className="ops-events-calendar-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
                <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01" />
              </svg>
            </span>
            <div>
              <h2>{data.title ?? "Events calendar"}</h2>
              {data.description && <p>{data.description}</p>}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <span className="ops-events-calendar-card__count">
              {interpolate(labels.eventCountTemplate, { count: calendarEvents.length })}
            </span>
            {onAddEvent && (
              <button
                type="button"
                className="ops-events-calendar-card__add-btn"
                onClick={onAddEvent}
                data-testid={testId ? `${testId}-add-event` : "events-calendar-add-event"}
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span>{addEventLabel}</span>
              </button>
            )}
          </div>
        </header>
      )}

      <div className="ops-events-calendar-card__toolbar">
        <div className="ops-events-calendar-card__navigation" aria-label="Calendar navigation">
          <button type="button" aria-label={labels.previous} onClick={() => navigate(-1)}>‹</button>
          <button type="button" onClick={() => updateDate(new Date())}>{labels.today}</button>
          <button type="button" aria-label={labels.next} onClick={() => navigate(1)}>›</button>
        </div>
        <h3 aria-live="polite">{getCalendarHeading(currentDate, currentView)}</h3>
        <div className="ops-events-calendar-card__views" aria-label="Calendar view">
          {VIEW_OPTIONS.map((option) => (
            <button
              type="button"
              key={option.value}
              className={currentView === option.value ? "is-active" : undefined}
              aria-pressed={currentView === option.value}
              onClick={() => updateView(option.value)}
            >
              {labels[option.label]}
            </button>
          ))}
        </div>
      </div>

      {calendarEvents.length === 0 ? (
        <div className="ops-events-calendar-card__empty">{labels.emptyState}</div>
      ) : (
        <div className="ops-events-calendar-card__calendar">
          <Calendar<CalendarEvent>
            localizer={localizer}
            events={calendarEvents}
            date={currentDate}
            view={currentView}
            views={["month", "week", "work_week", "day", "agenda"]}
            toolbar={false}
            dayLayoutAlgorithm="overlap"
            selectable={Boolean(onSlotSelect)}
            popup
            popupOffset={{ x: 0, y: 6 }}
            onNavigate={updateDate}
            onView={updateView}
            onSelectEvent={(event) => onEventSelect?.(event)}
            onSelectSlot={(slot) => onSlotSelect?.({
              startAt: slot.start.toISOString(),
              endAt: slot.end.toISOString(),
              action: slot.action,
            })}
            components={{ event: CalendarEventContent }}
            eventPropGetter={(event) => {
              const responseStatus = event.responseStatus ?? "pending";
              return {
                className: `ops-events-calendar-card__event ops-events-calendar-card__event--${responseStatus}`,
                style: { "--ops-calendar-event-color": event.color ?? "#087f70" } as CSSProperties,
              };
            }}
            tooltipAccessor={(event) => [event.title, event.location, event.description].filter(Boolean).join(" · ")}
            titleAccessor="title"
            startAccessor="start"
            endAccessor="end"
            allDayAccessor="allDay"
            min={new Date(1970, 0, 1, 6, 0)}
            max={new Date(1970, 0, 1, 22, 0)}
            scrollToTime={new Date(1970, 0, 1, 8, 0)}
          />
        </div>
      )}
    </section>
  );
}
