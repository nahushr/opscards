import { chatApiDoc, aiBotChatApiDoc } from "./apiDoc";
import { chatProps, aiBotChatProps } from "./data";
import ChatExample from "./components/ChatExample";
import AIBotChatExample from "./components/AIBotChatExample";
import chatCode from "./components/ChatExample.tsx?raw";
import aiBotChatCode from "./components/AIBotChatExample.tsx?raw";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  AddEditMessage,
  MessagesListCard,
  type MessagesListCardLabels,
  type MessagesListItem,
  MessagesGrid,
  DEFAULT_SUPER_DATA_GRID_LABELS as tableGridLabels,
} from "@simplishelf/opscards";
import { messageFormTestData } from "./messageFormTestData";
import { sampleProductImageGalleryLabels } from "../Products/data";

const sampleMessages: MessagesListItem[] = [
  { id: "message-401", senderName: "Elena Rostova", title: "Re: Winter delivery schedule", preview: "The updated delivery windows work for our Toronto stores. Please send the revised schedule when it is ready.", dateLabel: "Nov 20, 2026", unread: true },
  { id: "message-400", senderName: "Northstar Retail", title: "New purchase order attached", preview: "We have added the replenishment quantities for the east coast locations. The requested arrival date is December 4.", dateLabel: "Nov 19, 2026", unread: true, badge: "Purchase order" },
  { id: "message-399", senderName: "Marcus Vance", title: "Product specification question", preview: "Could you confirm whether the updated fabric specification applies to the olive colorway as well?", dateLabel: "Nov 18, 2026" },
  { id: "message-398", senderName: "System", title: "Pickup location onboarding complete", preview: "South Bend Depot is ready to fulfill orders. Contact information and inventory have been verified.", dateLabel: "Nov 17, 2026", badge: "System" },
];

const sampleMessagesLabels: MessagesListCardLabels = {
  heading: "Recent messages",
  description: "Select a message to read the full details.",
  unreadCountTemplate: "{count} unread",
  totalCountTemplate: "{count} total",
  newMessage: "New",
  deleteMessageTemplate: "Delete message: {title}",
  emptyTitle: "No messages",
  emptyDescription: "You do not have any messages yet.",
  showingCountTemplate: "Showing {visible} of {total} messages",
  loadMore: "Load more messages",
  loadingMore: "Loading messages…",
  loading: "Loading messages…",
  loadingAriaLabel: "Loading messages",
  listAriaLabel: "Recent messages list",
  messageAriaTemplate: "Message from {sender}: {title}, {date}",
};

export const messagesGridDoc: ComponentDoc = {
  id: "messages-grid",
  name: "MessagesGrid",
  category: "Chat",
  description:
    "Enterprise message delivery and communication administration grid matching SimpliShelf-Admin standards with message details, delivery schedule, audience counts, channel badges, and server filtering.",
  tags: ["Messages", "Chat", "Communications", "Delivery", "Audience", "Email"],
  props: [
    {
      name: "rows",
      type: "GridValidRowModel[]",
      required: true,
      description: "Message communication records with delivery specifications and audience metrics.",
    },
    {
      name: "labels",
      type: "SuperDataGridLabels",
      required: true,
      description: "Column labels and accessibility copy.",
    },
  ],
  code: `import { MessagesGrid } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function Example() {
  return (
    <MessagesGrid
      rows={messages}
      labels={tableGridLabels}
      height={800}
    />
  );
}`,
  render: () => (
    <MessagesGrid
      rows={sampleMessages.map((msg, idx) => ({
        id: msg.id,
        sender: { name: msg.senderName },
        subject: msg.title,
        preview: msg.preview,
        status: msg.unread ? "Unread" : "Read",
        createdAt: `2026-11-${String(20 - idx).padStart(2, "0")}T10:00:00.000Z`,
      }))}
      labels={tableGridLabels}
      imageGalleryLabels={sampleProductImageGalleryLabels}
      height={800}
    />
  ),
};

export const chatComponents: ComponentDoc[] = [
  {
    ...chatApiDoc, category: "Chat", dataPreview: chatProps,
    code: chatCode, render: () => <ChatExample />,
  },
  {
    ...aiBotChatApiDoc, category: "Chat", dataPreview: aiBotChatProps,
    code: aiBotChatCode, render: () => <AIBotChatExample />,
  },
  {
    id: "add-edit-message",
    name: "AddEditMessage",
    category: "Chat",
    description: "Compose or edit a message for a chat, issue discussion, or review thread, with participant, delivery, schedule, and attachment sections.",
    tags: ["Messages", "Chat", "Discussion", "PolyForm"],
    props: [
      { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditMessageValues>', required: false, description: "Select create or edit mode and optionally preload a message." },
      { name: "onSubmit", type: "(values: AddEditMessageValues) => void | Promise<void>", required: false, description: "Receives the validated message content, participants, delivery settings, and selected files." },
      { name: "testData", type: "Partial<AddEditMessageValues>", required: false, description: "Payload used by Fill test data." },
      { name: "disabled / submitLabel", type: "boolean / string", required: false, description: "Disable editing or override the top-right submit label." },
    ],
    code: `import { AddEditMessage, messageFormTestData } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nexport default function MessageEditor() {\n  return <AddEditMessage testData={messageFormTestData} />;\n}`,
    render: () => <AddEditMessage testData={messageFormTestData} />,
  },
  messagesGridDoc,
  {
    id: "messages-list-card",
    name: "MessagesListCard",
    category: "Chat",
    description: "A prop-driven inbox list based on Ultimate Company's Recent messages view, with sender avatars, unread indicators, message previews, optional delete actions, and host-controlled paging.",
    tags: ["Messages", "Inbox", "Email", "Chat", "List"],
    props: [
      { name: "messages", type: "MessagesListItem[]", required: true, description: "Visible message records with sender, title, plain-text preview, date label, unread state, and optional badge." },
      { name: "labels", type: "MessagesListCardLabels", required: true, description: "All headings, statuses, empty/loading copy, button labels, and accessible templates. Templates accept {count}, {visible}, {total}, {sender}, {title}, and {date} as applicable." },
      { name: "totalCount", type: "number", required: false, default: "messages.length", description: "Total server result count used in summary chips and the footer." },
      { name: "loading / loadingMore / hasMore", type: "boolean", required: false, description: "Control initial loading, incremental paging state, and whether the load-more action is shown." },
      { name: "onSelect", type: "(message: MessagesListItem) => void", required: false, description: "Receives the chosen message so the host can open it and mark it read." },
      { name: "onDelete", type: "(message: MessagesListItem) => void", required: false, description: "When provided, displays the per-message delete action and forwards the selected record." },
      { name: "onLoadMore", type: "() => void", required: false, description: "Requests the next page from the host application." },
      { name: "className", type: "string", required: false, description: "Optional class applied to the outer list section for host layout styling." },
    ],
    dataSchema: {
      name: "MessagesListItem",
      description: "One caller-supplied message row. Date formatting and preview text preparation stay with the host application.",
      typescriptInterface: "interface MessagesListItem { id: string | number; senderName: string; senderAvatarUrl?: string; title: string; preview: string; dateLabel: string; unread?: boolean; badge?: string }",
      fields: [
        { name: "id", type: "string | number", required: true, description: "Stable message identifier used as the row key." },
        { name: "senderName", type: "string", required: true, description: "Display name of the sender." },
        { name: "senderAvatarUrl", type: "string", required: false, description: "Optional avatar image URL; initials are shown when omitted." },
        { name: "title", type: "string", required: true, description: "Message subject or title." },
        { name: "preview", type: "string", required: true, description: "Plain-text preview prepared by the host." },
        { name: "dateLabel", type: "string", required: true, description: "Formatted date label prepared by the host." },
        { name: "unread", type: "boolean", required: false, default: "false", description: "Highlights the sender/title and adds unread markers." },
        { name: "badge", type: "string", required: false, description: "Optional contextual badge such as a message category." },
      ],
    },
    code: `import React from "react";
import { MessagesListCard, type MessagesListCardLabels, type MessagesListItem } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const messages: MessagesListItem[] = ${JSON.stringify(sampleMessages, null, 2)};
const labels: MessagesListCardLabels = ${JSON.stringify(sampleMessagesLabels, null, 2)};

export default function MessagesListExample() {
  return <MessagesListCard
    messages={messages} labels={labels} totalCount={24} hasMore
    onSelect={(message) => console.log("Open message", message.id)}
    onDelete={(message) => console.log("Delete message", message.id)}
    onLoadMore={() => console.log("Load the next page")}
  />;
}`,
    render: () => (
      <div style={{ width: "100%", maxWidth: 960 }}>
        <MessagesListCard
          messages={sampleMessages}
          labels={sampleMessagesLabels}
          totalCount={24}
          hasMore
          onSelect={(message) => console.log("Selected message:", message.id)}
          onDelete={(message) => console.log("Delete message:", message.id)}
          onLoadMore={() => console.log("Load more messages")}
        />
      </div>
    ),
  },
];

export const chatCategory: FeatureGroup = {
  id: "Chat",
  name: "Chat & Discussions",
  icon: "chat",
  badge: `${chatComponents.length} Cards`,
  description: "Participant chat, AI assistant conversations, messages inboxes, and communication grids.",
  components: chatComponents,
};
