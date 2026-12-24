import type { FeatureGroup } from "../../types";
import { eventDetailsComponent } from "../Content";
import { calendarEventFormComponent } from "../Miscellaneous";

const eventsComponents = [eventDetailsComponent, calendarEventFormComponent];

export const eventsCategory: FeatureGroup = {
  id: "Events",
  name: "Events",
  icon: "calendar",
  badge: `${eventsComponents.length} Cards`,
  description: "Plan meetings, manage invitations, and review scheduled events.",
  components: eventsComponents,
};
