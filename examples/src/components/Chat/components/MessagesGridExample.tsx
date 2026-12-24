import { useState } from "react";
import {
  MessagesGrid,
  type MessageGridRow,
  DEFAULT_SUPER_DATA_GRID_LABELS as tableGridLabels,
} from "@simplishelf/opscards";
import { fetchUserGroups, fetchUsers } from "../../../mockservices";
import { sampleMessages, samplePriorityConfigs } from "../data/messagesListData";
import { sampleProductImageGalleryLabels } from "../../Products/data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const CHANNELS: string[][] = [
  ["In-app", "Email"],
  ["Email"],
  ["In-app", "SMS"],
  ["In-app", "Email", "SMS"],
  ["SMS"],
];
const STATUSES = ["Sent", "Scheduled", "Delivered", "Draft", "Pending"];

const catalogUsers = fetchUsers({ start: 0, end: 500 });
const catalogUserGroups = fetchUserGroups(0, 500);

function pickSliceIds<T>(
  list: readonly T[],
  getId: (item: T) => string | number,
  startOffset: number,
  count: number,
): Array<string | number> {
  if (list.length === 0) return [];
  const safeCount = Math.min(count, list.length);
  const picked: Array<string | number> = [];
  for (let i = 0; i < safeCount; i += 1) {
    picked.push(getId(list[(startOffset + i) % list.length]));
  }
  return Array.from(new Set(picked));
}

export const messageGridRows: MessageGridRow[] = sampleMessages.map((msg, idx) => {
  const userCount = 12 + ((idx * 5) % Math.max(1, Math.min(28, catalogUsers.length - 12)));
  const groupCount = 4 + ((idx * 2) % Math.max(1, Math.min(10, catalogUserGroups.length - 4)));

  return {
    id: msg.id,
    messageId: msg.id,
    title: msg.title,
    body: msg.htmlContent ?? msg.content ?? msg.preview,
    channel: CHANNELS[idx % CHANNELS.length],
    priority: msg.priority ?? "Normal",
    status: msg.unread ? "Scheduled" : STATUSES[idx % STATUSES.length],
    scheduledAt: `2026-11-${String(Math.max(1, 20 - idx)).padStart(2, "0")}T${String(9 + (idx % 8)).padStart(2, "0")}:30:00.000Z`,
    timezone: "America/New_York",
    notes: msg.badge ? `Category: ${msg.badge}` : "",
    recipientUserIds: pickSliceIds(catalogUsers, (u) => u.userId, idx * 3, userCount),
    recipientUserGroupIds: pickSliceIds(catalogUserGroups, (g) => g.userGroupId, idx * 2, groupCount),
    createdBy: {
      name: msg.senderName,
      email: msg.senderEmail ?? `${msg.senderName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@opscards.example`,
      avatarUrl: msg.senderAvatarUrl,
      role: msg.senderRole,
      company: msg.senderCompany,
    },
    createdAt: `2026-11-${String(Math.max(1, 20 - idx)).padStart(2, "0")}T10:00:00.000Z`,
    dateLabel: msg.dateLabel,
    timeLabel: msg.timeLabel,
    attachments: msg.attachments,
  };
});

export default function MessagesGridExample(): JSX.Element {
  const [rows, setRows] = useState<MessageGridRow[]>(messageGridRows);

  return (
    <MessagesGrid
      rows={rows}
      userRows={catalogUsers}
      userGroupRows={catalogUserGroups}
      labels={tableGridLabels}
      imageGalleryLabels={sampleProductImageGalleryLabels}
      priorityConfigs={samplePriorityConfigs}
      height={800}
      onAddMessage={() => logToShowcaseConsole("[MessagesGrid] Add message clicked")}
      onImportMessages={() => logToShowcaseConsole("[MessagesGrid] Import messages clicked")}
      onEdit={(messageId) => logToShowcaseConsole(`[MessagesGrid] Edit ${messageId}`)}
      onDelete={(messageId) => {
        setRows((prev) => prev.filter((row) => row.messageId !== messageId));
        logToShowcaseConsole(`[MessagesGrid] Deleted ${messageId}`);
      }}
    />
  );
}
