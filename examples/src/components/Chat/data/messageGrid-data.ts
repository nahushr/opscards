import type { MessageGridRow, ViewMessageData } from "@simplishelf/opscards";
import { sampleMessages } from "./messagesListData";

export const messageGridRows: MessageGridRow[] = sampleMessages.map((message, index) => ({
  id: message.id,
  messageId: message.id,
  title: message.title,
  body: message.htmlContent ?? message.content ?? message.preview,
  channel: index % 3 === 0 ? "Email" : index % 3 === 1 ? "In-app" : "SMS",
  priority: message.priority ?? "Normal",
  status: index === 0 ? "Scheduled" : index % 4 === 0 ? "Sent" : "Draft",
  scheduledAt: { dateTime: index === 0 ? new Date("2026-12-05T09:00:00.000Z") : null, timezone: "Asia/Kolkata" },
  timezone: "Asia/Kolkata",
  notes: index === 0 ? "Confirm the receiving appointment before sending the final schedule." : "",
  recipientUserIds: [1000 + index, 1100 + index, 1200 + index],
  recipientUserGroupIds: index % 2 === 0 ? [500 + index, 600 + index] : [500 + index],
  createdBy: {
    name: index % 2 === 0 ? "Sofia Bennett" : "Marcus Vance",
    email: index % 2 === 0 ? "sofia.bennett@simplishelf.com" : "marcus.vance@simplishelf.com",
  },
  createdAt: `2026-11-${String(Math.max(1, 20 - index)).padStart(2, "0")}T10:00:00.000Z`,
}));

export const viewMessageData: ViewMessageData = {
  messageId: "MSG-2026-2048",
  title: "Confirm delivery appointment for PO-2026-1048",
  body: "<p>The shipment is scheduled for <strong>December 5, 2026</strong>. Please confirm the receiving appointment and dock assignment.</p><ul><li>Confirm the receiving time</li><li>Share the dock assignment with the carrier</li></ul>",
  channel: "In-app",
  priority: "High",
  status: "Scheduled",
  scheduledAt: { dateTime: new Date("2026-12-05T09:00:00.000Z"), timezone: "Asia/Kolkata" },
  timezone: "Asia/Kolkata",
  notes: "Confirm the receiving appointment before sending the final schedule.",
  recipientUserIds: [1001, 1002, 1003],
  recipientUserGroupIds: [501, 502],
  createdBy: { name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com" },
  createdAt: "2026-11-20T10:00:00.000Z",
  modifiedBy: { name: "Marcus Vance", email: "marcus.vance@simplishelf.com" },
  modifiedAt: "2026-11-21T14:30:00.000Z",
};
