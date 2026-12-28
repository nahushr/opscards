import { CalendarEventFormCard, type CalendarEventDraft } from "@simplishelf/opscards";
import { calendarEventFormProps } from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function CalendarEventFormCardExample(): JSX.Element {
  const handleSubmit = (event: CalendarEventDraft): void => {
    logToShowcaseConsole(event, "Submitted calendar event");
  };

  return <CalendarEventFormCard {...calendarEventFormProps} onSubmit={handleSubmit} />;
}
