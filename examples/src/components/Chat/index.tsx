import { chatApiDoc, aiBotChatApiDoc } from "./apiDoc";
import { chatProps, aiBotChatProps } from "./data";
import ChatExample from "./components/ChatExample";
import AIBotChatExample from "./components/AIBotChatExample";
import MessagesListCardExample from "./components/MessagesListCardExample";
import AddEditMessageExample from "./components/AddEditMessageExample";
import MessagesGridExample, { messageGridRows } from "./components/MessagesGridExample";
import MessageSettingsCardExample, { messageSettingsSample } from "./components/MessageSettingsCardExample";
import MessageDetailCardExample, { sampleDetailMessage } from "./components/MessageDetailCardExample";
import ViewMessageDetailsExample from "./components/ViewMessageDetailsExample";
import chatCode from "./components/ChatExample.tsx?raw";
import aiBotChatCode from "./components/AIBotChatExample.tsx?raw";
import messagesListCardCode from "./components/MessagesListCardExample.tsx?raw";
import addEditMessageCode from "./components/AddEditMessageExample.tsx?raw";
import messagesGridCode from "./components/MessagesGridExample.tsx?raw";
import messageSettingsCardCode from "./components/MessageSettingsCardExample.tsx?raw";
import messageDetailCardCode from "./components/MessageDetailCardExample.tsx?raw";
import viewMessageDetailsCode from "./components/ViewMessageDetailsExample.tsx?raw";
import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildChatDashboard } from "../executiveDashboardsDataPart2";
import { makeMcpGuide } from "../mcpGuides";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { DEFAULT_SUPER_DATA_GRID_LABELS as tableGridLabels } from "@simplishelf/opscards";
import { addEditMessageProps, messageFormTestData } from "./data/addEditMessage-data";
import { viewMessageData } from "./data/messageGrid-data";
import {
  sampleMessages,
  sampleMessagesLabels,
  samplePriorityConfigs,
} from "./data/messagesListData";
import { sampleProductImageGalleryLabels } from "../Products/data";

const messagesListCardDoc: ComponentDoc = {
  id: "messages-list-card",
  name: "MessagesListCard",
  category: "Chat",
  description:
    "A prop-driven inbox list styled with the OpsCards emerald theme, featuring sender avatars, unread accent bars, category badges, priority chips, rich HTML message modal, shared AttachmentCards, and host-controlled paging.",
  tags: ["Messages", "Inbox", "Email", "Chat", "List"],
  dataPreview: {
    messages: sampleMessages,
    labels: sampleMessagesLabels,
    priorityConfigs: samplePriorityConfigs,
    totalCount: sampleMessages.length,
    hasMore: true,
  },
  props: [
    { name: "messages", type: "MessagesListItem[]", required: true, description: "Visible message records with sender details, title, plain-text preview, optional rich htmlContent, date/time labels, unread state, badge, priority, and attachments." },
    { name: "labels", type: "MessagesListCardLabels", required: true, description: "All headings, statuses, empty/loading copy, modal copy, button labels, and accessible templates." },
    { name: "priorityConfigs", type: "Record<string, MessagesListPriorityConfig>", required: false, description: "Prop-driven label and color configuration for priority chips (Low, Normal, High, Urgent or custom values)." },
    { name: "totalCount", type: "number", required: false, default: "messages.length", description: "Total server result count used in summary chips and the footer." },
    { name: "loading / loadingMore / hasMore", type: "boolean", required: false, description: "Control initial loading, incremental paging state, and whether the load-more action is shown." },
    { name: "disableDetailModal", type: "boolean", required: false, default: "false", description: "Disable the built-in OpsModal message viewer when the host renders its own detail view." },
    { name: "onSelect", type: "(message: MessagesListItem) => void", required: false, description: "Receives the chosen message so the host can open it and mark it read." },
    { name: "onDelete", type: "(message: MessagesListItem) => void", required: false, description: "When provided, displays the per-message delete action and forwards the selected record." },
    { name: "onLoadMore", type: "() => void", required: false, description: "Requests the next page from the host application." },
    { name: "className", type: "string", required: false, description: "Optional class applied to the outer list section for host layout styling." },
  ],
  dataSchema: {
    name: "MessagesListItem",
    description: "One caller-supplied message row. Date/time formatting, rich HTML content, priority styling, and attachments are supplied via props.",
    typescriptInterface: "interface MessagesListItem { id: string | number; senderName: string; senderAvatarUrl?: string; senderEmail?: string; senderRole?: string; senderCompany?: string; title: string; preview: string; content?: string; htmlContent?: string; dateLabel: string; timeLabel?: string; unread?: boolean; badge?: string; priority?: string; priorityLabel?: string; priorityColor?: string; priorityBackgroundColor?: string; priorityBorderColor?: string; attachments?: MessagesListAttachment[] }",
    fields: [
      { name: "id", type: "string | number", required: true, description: "Stable message identifier used as the row key." },
      { name: "senderName", type: "string", required: true, description: "Display name of the sender." },
      { name: "senderAvatarUrl", type: "string", required: false, description: "Optional avatar image URL; smart icons are shown when omitted." },
      { name: "title", type: "string", required: true, description: "Message subject or title." },
      { name: "preview", type: "string", required: true, description: "Plain-text preview shown in the list row." },
      { name: "htmlContent", type: "string", required: false, description: "Rich HTML body rendered inside the message detail modal." },
      { name: "dateLabel", type: "string", required: true, description: "Formatted date label prepared by the host." },
      { name: "timeLabel", type: "string", required: false, description: "Optional formatted time label shown beneath the date." },
      { name: "unread", type: "boolean", required: false, default: "false", description: "Highlights the sender/title and adds unread markers." },
      { name: "badge", type: "string", required: false, description: "Optional contextual badge such as a message category." },
      { name: "priority", type: "string", required: false, description: "Priority key matched against priorityConfigs (e.g. Low, Normal, High, Urgent)." },
      { name: "attachments", type: "MessagesListAttachment[]", required: false, description: "Optional files rendered via the shared AttachmentCards component." },
    ],
  },
  code: messagesListCardCode,
  render: () => <MessagesListCardExample />,
};

export const messagesGridDoc: ComponentDoc = {
  id: "messages-grid",
  name: "MessagesGrid",
  category: "Chat",
  description:
    "Server-capable message administration grid with subject and body preview, channel, priority, status, send schedule, audience counts, audit data, saved views, and a read-only message detail modal.",
  tags: ["Messages", "Chat", "Communications", "Delivery", "Audience", "Email"],
  dataPreview: {
    rows: messageGridRows,
    labels: tableGridLabels,
    imageGalleryLabels: sampleProductImageGalleryLabels,
    height: 800,
  },
  props: [
    {
      name: "rows",
      type: "MessageGridRow[]",
      required: true,
      description: "Message records using the same subject, body, channel, priority, status, scheduled time, notes, and selected recipient IDs as AddEditMessage.",
    },
    {
      name: "labels",
      type: "SuperDataGridLabels",
      required: true,
      description: "Column labels and accessibility copy.",
    },
    { name: "onView / onEdit", type: "(messageId, row) => void", required: false, description: "Override the built-in view action or connect the edit action to host message workflows." },
    { name: "onAddMessage / onImportMessages", type: "() => void", required: false, description: "Adds optional Add Message and Import Messages actions above the grid." },
    { name: "fetchData / endpoints / dataSource", type: "server grid loader", required: false, description: "Supports shared server pagination, filtering, sorting, and saved-view contracts." },
    { name: "messagesLabels / viewLabels", type: "Partial<MessagesGridLabels> / Partial<ViewMessageLabels>", required: false, description: "Customize message column, action, modal, and detail-view copy." },
  ],
  code: messagesGridCode,
  render: () => <MessagesGridExample />,
};

const viewMessageDetailsDoc: ComponentDoc = {
  id: "view-message-details",
  name: "ViewMessageDetails",
  category: "Chat",
  description: "Read-only message detail component built from the same fields as AddEditMessage, including delivery settings and timezone, rich message content, recipient IDs, internal notes, and optional audit history.",
  tags: ["Messages", "View", "Details", "Chat", "Recipients"],
  dataPreview: { data: viewMessageData },
  props: [
    { name: "data", type: "ViewMessageData", required: true, description: "Read-only message fields matching AddEditMessageValues, with optional created and modified audit metadata." },
    { name: "labels", type: "Partial<ViewMessageLabels>", required: false, description: "Overrides titles and field labels for details, content, recipients, internal notes, and audit." },
    { name: "icons", type: "Partial<Record<string, OpsIconValue>>", required: false, description: "Overrides section and field icons using semantic names, React nodes, or icon strings." },
    { name: "cards", type: "OpsViewCardConfig[]", required: false, description: "Replaces the default detail sections with a host-provided OpsViewSchemaRenderer card layout." },
    { name: "detailFields / disabledBgCard / testId", type: "OpsViewDetailField[] / boolean / string", required: false, description: "Adds shared title/value rows, hides the outer card surface, or sets a stable test identifier." },
  ],
  dataSchema: {
    name: "ViewMessageData",
    description: "Message detail data mirrors AddEditMessageValues and adds optional audit metadata.",
    typescriptInterface: "interface ViewMessageData { messageId: string | number; title: string; body: string; channel: string; priority: string; status: string; scheduledAt: DateTimeValue; timezone: string; notes: string; recipientUserIds: Array<string | number>; recipientUserGroupIds: Array<string | number>; createdBy?: GridAuditActor | string | null; createdAt?: string | number | Date | null; modifiedBy?: GridAuditActor | string | null; modifiedAt?: string | number | Date | null }",
    fields: [
      { name: "messageId", type: "string | number", required: true, description: "Stable message record identifier." },
      { name: "title / body", type: "string", required: true, description: "Subject and rich message body from AddEditMessage." },
      { name: "channel / priority / status", type: "string", required: true, description: "Message delivery and lifecycle settings." },
      { name: "scheduledAt / timezone", type: "DateTimeValue / string", required: true, description: "Optional send date and time with a separately selected timezone." },
      { name: "recipientUserIds / recipientUserGroupIds", type: "Array<string | number>", required: true, description: "Selected user and user-group identifiers displayed as recipient chips." },
      { name: "notes", type: "string", required: true, description: "Private internal message notes." },
      { name: "createdBy / createdAt / modifiedBy / modifiedAt", type: "audit metadata", required: false, description: "Optional audit details displayed in a shared AuditTrailCard." },
    ],
  },
  code: viewMessageDetailsCode,
  render: () => <ViewMessageDetailsExample />,
};

const messageSettingsCardDoc: ComponentDoc = {
  id: "message-settings-card",
  name: "MessageSettingsCard",
  category: "Chat",
  description:
    "Standalone prop-driven summary card showing message status, priority, delivery channels, send schedule, and timezone. Reused directly inside MessagesGrid's Message settings column.",
  tags: ["Messages", "Settings", "Status", "Priority", "Schedule"],
  dataPreview: {
    title: "Message settings",
    subtitle: "Status, priority, channels, and send schedule.",
    data: messageSettingsSample,
  },
  props: [
    { name: "data", type: "MessageSettingsData", required: true, description: "Status, priority, channel (string or string[]), scheduledAt, and timezone values." },
    { name: "title / subtitle", type: "string", required: false, description: "Optional card header copy when rendered outside a DataGrid cell." },
    { name: "bare", type: "boolean", required: false, default: "false", description: "Removes outer card border and background for compact embedding inside MessagesGrid." },
  ],
  code: messageSettingsCardCode,
  render: () => <MessageSettingsCardExample />,
};

const messageDetailCardDoc: ComponentDoc = {
  id: "message-detail-card",
  name: "MessageDetailCard",
  category: "Chat",
  description:
    "Standalone prop-driven message detail card displaying sender details, priority chip, rich sanitized HTML message body, and shared AttachmentCards. Reused directly inside MessageDetailModal for both MessagesListCard and MessagesGrid.",
  tags: ["Messages", "Detail", "HTML", "Attachments", "Modal"],
  dataPreview: {
    message: sampleDetailMessage,
    labels: sampleMessagesLabels,
    priorityConfigs: samplePriorityConfigs,
  },
  props: [
    { name: "message", type: "MessagesListItem", required: true, description: "Message record with sender details, title, rich htmlContent (or content/preview), date/time, priority, and attachments." },
    { name: "labels", type: "Partial<MessagesListCardLabels>", required: false, description: "Optional label overrides for From, Message, Attachments, and Download." },
    { name: "priorityConfigs", type: "Record<string, MessagesListPriorityConfig>", required: false, description: "Prop-driven chip label and color overrides for priorities." },
    { name: "showHeader", type: "boolean", required: false, default: "true", description: "Displays title and date/time header when rendered outside a modal." },
    { name: "bare", type: "boolean", required: false, default: "false", description: "Removes the outer card frame when embedded inside MessageDetailModal." },
  ],
  code: messageDetailCardCode,
  render: () => <MessageDetailCardExample />,
};

export const chatComponents: ComponentDoc[] = [
  {
    id: "chat-discussions-executive-dashboard",
    name: "ChatDiscussionsExecutiveDashboard",
    category: "Chat",
    description: "Executive messaging dashboard covering unread backlog, high-priority messages, attachments, tagged discussion topics, and sender activity.",
    tags: ["Dashboard", "Executive", "Chat", "Messaging", "Topics"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven KPI, sender, topic, priority, unread, and attachment snapshot computed from message records." }],
    dataPreview: buildChatDashboard(),
    code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildChatDashboard } from "../executiveDashboardsDataPart2";\n\nexport default function ChatDiscussionsExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildChatDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildChatDashboard()} />,
  },
  messageSettingsCardDoc,
  messageDetailCardDoc,
  {
    ...chatApiDoc,
    category: "Chat",
    dataPreview: chatProps,
    code: chatCode,
    render: () => <ChatExample />,
  },
  {
    ...aiBotChatApiDoc,
    category: "Chat",
    dataPreview: aiBotChatProps,
    code: aiBotChatCode,
    render: () => <AIBotChatExample />,
  },
  messagesListCardDoc,
  {
    id: "add-edit-message",
    name: "AddEditMessage",
    category: "Chat",
    description:
      "Compose or edit an in-app, email, or SMS message with full-width subject and rich body, selectable user and user-group recipients, optional scheduling, and internal notes.",
    tags: ["Messages", "Chat", "Discussion", "PolyForm"],
    dataPreview: {
      mode: "add",
      testData: messageFormTestData,
      userRows: addEditMessageProps.userRows?.slice(0, 3),
      userRowCount: addEditMessageProps.userRows?.length,
      userGroupRows: addEditMessageProps.userGroupRows?.slice(0, 3),
      userGroupRowCount: addEditMessageProps.userGroupRows?.length,
    },
    props: [
      { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditMessageValues>', required: false, description: "Select create or edit mode and optionally preload a message." },
      { name: "userRows / userGroupRows", type: "GridValidRowModel[]", required: false, description: "Provide the rows shown in the selectable Users and User Groups recipient grids." },
      { name: "onSubmit", type: "(values: AddEditMessageValues) => void | Promise<void>", required: false, description: "Receives the validated message content, selected user and user-group IDs, message settings, schedule, and internal notes." },
      { name: "testData", type: "Partial<AddEditMessageValues>", required: false, description: "Payload used by Fill test data." },
      { name: "disabled / submitLabel", type: "boolean / string", required: false, description: "Disable editing or override the top-right submit label." },
    ],
    code: addEditMessageCode,
    render: () => <AddEditMessageExample />,
  },
  messagesGridDoc,
  viewMessageDetailsDoc,
];

export const chatCategory: FeatureGroup = {
  id: "Chat",
  name: "Chat & Discussions",
  icon: "chat",
  badge: `${chatComponents.length} Cards`,
  description:
    "Participant chat, AI assistant conversations, messages inboxes, and communication grids.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "chat",
    "opscards-chat",
    "Chat & Discussions covers threaded chat, AI Bot Chat, message lists, message settings, MessagesGrid, and executive communication analytics. Connect AI to Chat & Discussions only (--scope chat) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: chatComponents,
};
