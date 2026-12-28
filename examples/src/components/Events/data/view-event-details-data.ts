import type { ViewEventDetailsProps } from "@simplishelf/opscards";
import { fetchUsers } from "../../../mockservices/mockUserService";
import { fetchUserGroups } from "../../../mockservices/mockUserGroupService";

export const viewEventDetailsProps: ViewEventDetailsProps = {
  data: {
    eventName: "Q4 Fulfillment Planning",
    eventType: "WORKSHOP",
    priorityStatus: "HIGH",
    startDateTime: "2026-11-25T09:00",
    endDateTime: "2026-11-25T10:30",
    timeZone: "America/New_York",
    location: "Northstar HQ · Conference room 4A",
    description: "<p>Review seasonal shipping volume and confirm pickup coverage for priority accounts.</p><ul><li>Approve the weekly capacity plan</li><li>Assign carrier follow-ups</li><li>Confirm customer communication owners</li></ul>",
    notes: "<p><strong>Internal preparation:</strong> bring the latest warehouse capacity forecast and carrier exception report.</p><ul><li>Confirm the carrier escalation owner</li><li>Share the draft capacity plan with finance</li></ul>",
    color: "#168253",
    colorLabel: "Green",
    allDay: false,
    responseStatus: "accepted",
    userIds: [1, 3, 4],
    userGroupIds: [1, 2],
    createdBy: "Alex Morgan",
    createdAt: "2026-11-18T14:30:00-05:00",
    modifiedBy: "Priya Shah",
    modifiedAt: "2026-11-21T09:15:00-05:00",
  },
  eventTypes: [
    { value: "MEETING", label: "Meeting" },
    { value: "WORKSHOP", label: "Workshop" },
    { value: "TRAINING", label: "Training" },
  ],
  priorities: [
    { value: "LOW", label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH", label: "High" },
    { value: "URGENT", label: "Urgent" },
  ],
  userRows: fetchUsers({ start: 0, end: 100 }),
  userGroupRows: fetchUserGroups(0, 100),
};
