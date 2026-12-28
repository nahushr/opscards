import { EventsCalendarCard } from "@simplishelf/opscards";
import { eventsCalendarProps } from "../data";
import { useEventsCalendarShowcase } from "./useEventsCalendarShowcase";

export default function EventsCalendarCardExample(): JSX.Element {
  const { calendarProps, dialogs } = useEventsCalendarShowcase(eventsCalendarProps);

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <EventsCalendarCard {...calendarProps} />
      {dialogs}
    </div>
  );
}
