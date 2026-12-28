import type { ComponentDoc, FeatureGroup } from "../../types";
import { makeMcpGuide } from "../mcpGuides";
import { calendarEventFormComponent } from "../Miscellaneous";
import { eventsCalendarApiDoc, meetingsDashboardApiDoc, viewEventDetailsApiDoc } from "./apiDoc";
import { eventsCalendarProps, viewEventDetailsProps } from "./data";
import { eventsCalendarData } from "./data/events-calendar-data";
import EventsCalendarCardExample from "./components/EventsCalendarCardExample";
import MeetingsExecutiveDashboardExample from "./components/MeetingsExecutiveDashboardExample";
import ViewEventDetailsExample from "./components/ViewEventDetailsExample";
import eventsCalendarCardCode from "./components/EventsCalendarCardExample.tsx?raw";
import meetingsExecutiveDashboardCode from "./components/MeetingsExecutiveDashboardExample.tsx?raw";
import viewEventDetailsCode from "./components/ViewEventDetailsExample.tsx?raw";

const eventsCalendarComponent: ComponentDoc = {
  ...eventsCalendarApiDoc,
  category: "Meetings",
  dataPreview: eventsCalendarProps,
  code: eventsCalendarCardCode,
  render: () => <EventsCalendarCardExample />,
};

const viewEventDetailsComponent: ComponentDoc = {
  ...viewEventDetailsApiDoc,
  category: "Meetings",
  dataPreview: viewEventDetailsProps,
  code: viewEventDetailsCode,
  render: () => <ViewEventDetailsExample />,
};

const meetingsExecutiveDashboardComponent: ComponentDoc = {
  ...meetingsDashboardApiDoc,
  category: "Meetings",
  dataPreview: eventsCalendarData.events,
  code: meetingsExecutiveDashboardCode,
  render: () => <MeetingsExecutiveDashboardExample events={eventsCalendarData.events} />,
};

const eventsComponents = [meetingsExecutiveDashboardComponent, eventsCalendarComponent, calendarEventFormComponent, viewEventDetailsComponent];

export const eventsCategory: FeatureGroup = {
  id: "Events",
  name: "Meetings",
  icon: "calendar",
  badge: `${eventsComponents.length} Cards`,
  description: "Plan meetings, manage invitations, and review scheduled events.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "meetings",
    "opscards-meetings",
    "Meetings covers the calendar, event creation and read-only details, plus an executive dashboard for volume, meeting categories, common start times, invitation responses, and follow-up priorities. Connect AI to Meetings only (--scope meetings) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: eventsComponents,
};
