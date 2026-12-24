import type { ComponentDoc, FeatureGroup } from "../../types";
import { eventDetailsComponent } from "../Content";
import { calendarEventFormComponent } from "../Miscellaneous";
import { eventsCalendarApiDoc } from "./apiDoc/events-calendar-api";
import { eventsCalendarProps } from "./data";
import EventsCalendarCardExample from "./components/EventsCalendarCardExample";
import eventsCalendarCardCode from "./components/EventsCalendarCardExample.tsx?raw";

const eventsCalendarComponent: ComponentDoc = {
  ...eventsCalendarApiDoc,
  category: "Events",
  dataPreview: eventsCalendarProps,
  code: eventsCalendarCardCode,
  render: () => <EventsCalendarCardExample />,
};

const eventsComponents = [eventsCalendarComponent, eventDetailsComponent, calendarEventFormComponent];

export const eventsCategory: FeatureGroup = {
  id: "Events",
  name: "Events",
  icon: "calendar",
  badge: `${eventsComponents.length} Cards`,
  description: "Plan meetings, manage invitations, and review scheduled events.",
  components: eventsComponents,
};
