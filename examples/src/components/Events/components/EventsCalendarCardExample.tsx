import { EventsCalendarCard } from "@simplishelf/opscards";
import { eventsCalendarProps } from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function EventsCalendarCardExample(): JSX.Element {
  return (
    <EventsCalendarCard
      {...eventsCalendarProps}
      onEventSelect={(event) => logToShowcaseConsole(event, "Selected calendar event")}
      onSlotSelect={(slot) => logToShowcaseConsole(slot, "Selected calendar time")}
      onDateChange={(date) => logToShowcaseConsole(date.toISOString(), "Calendar date changed")}
      onViewChange={(view) => logToShowcaseConsole(view, "Calendar view changed")}
    />
  );
}
