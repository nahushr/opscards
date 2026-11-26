import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ReviewThread,
  AddEditMessage,
  type ReviewThreadProps,
  MessagesListCard,
  type MessagesListCardLabels,
  type MessagesListItem,
  MessagesGrid,
} from "@simplishelf/opscards";
import { messageFormTestData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../utils/showcaseLogger";
import { ServerGridPreview } from "../Tables/ServerGridPreview";
import {
  tableGridLabels,
  tableGridPreviewLabels,
  tableSamples,
} from "../Tables/data";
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

const sampleReviewThreadProps: ReviewThreadProps = {
  variant: "review",
  data: {
    id: "review-8819",
    kind: "review",
    title: "All-Weather Technical Pack",
    author: "ARC'TERYX Store",
    createdAt: "2026-10-18T14:30:00Z",
    body: "Verified feedback from customers who use this pack in the field.",
    status: "Verified product feedback",
    showRating: true,
    comments: [
      {
        id: "review-1",
        author: "Elena Rostova",
        authorType: "customer",
        text: "The pack stayed completely dry during a full day in heavy rain. The internal organization is excellent for field gear.",
        createdAt: "2026-10-18T14:32:00Z",
        rating: 5,
        reactions: { "+1": 8, heart: 3 },
        replies: [
          {
            id: "reply-1",
            author: "ARC'TERYX Store",
            authorType: "business",
            text: "Thanks for sharing your field notes, Elena. We are glad the weather protection and pocket layout are working well for you.",
            createdAt: "2026-10-18T15:04:00Z",
          },
        ],
      },
      {
        id: "review-2",
        author: "Marcus Vance",
        authorType: "customer",
        text: "Comfortable under load and easy to adjust. I would like a slightly larger pocket for a water bottle.",
        createdAt: "2026-10-17T09:12:00Z",
        rating: 4,
        reactions: { hooray: 2 },
      },
    ],
    authorTypeStyles: {
      business: {
        label: "Store",
        icon: "✓",
        color: "#0f766e",
        backgroundColor: "#e8f5ed",
        borderColor: "#c9e2d1",
        cardColor: "#f5faf6",
        cardBorderColor: "#dce7dd",
        cardTextColor: "#26372d",
        avatarBackgroundColor: "#dff1e6",
        avatarTextColor: "#0f766e",
      },
    },
    hasMore: true,
    totalRootComments: 24,
  },
  labels: {
    variants: {
      issue: {
        sectionTitle: "Issue discussion",
        sectionAriaLabel: "Issue discussion thread",
        commentNoun: "comments",
        emptyMessage: "No comments yet.",
        loadMore: "Load older comments",
        loadingMore: "Loading comments…",
        loadError: "Comments could not be loaded.",
        headerEyebrow: "Issue",
        issueHeaderEyebrowTemplate: "Issue #{id}",
        defaultHeaderTitle: "Discussion",
        headerAuthorLabel: "Opened by",
        externalLinkLabel: "Open issue",
      },
      review: {
        sectionTitle: "Customer reviews",
        sectionAriaLabel: "Customer review thread",
        commentNoun: "reviews",
        emptyMessage: "No reviews yet.",
        loadMore: "Load more reviews",
        loadingMore: "Loading reviews…",
        loadError: "Reviews could not be loaded.",
        headerEyebrow: "Product review",
        issueHeaderEyebrowTemplate: "Review #{id}",
        defaultHeaderTitle: "Review",
        headerAuthorLabel: "Posted by",
        externalLinkLabel: "Open review",
      },
      chat: {
        sectionTitle: "Conversation",
        sectionAriaLabel: "Chat conversation",
        commentNoun: "messages",
        emptyMessage: "Start the conversation.",
        loadMore: "Load older messages",
        loadingMore: "Loading messages…",
        loadError: "Messages could not be loaded.",
        headerEyebrow: "Conversation",
        issueHeaderEyebrowTemplate: "Conversation #{id}",
        defaultHeaderTitle: "Conversation",
        headerAuthorLabel: "Started by",
        externalLinkLabel: "Open conversation",
      },
    },
    currentUserFallback: "You",
    anonymousAuthor: "Anonymous",
    comment: {
      reactionsAriaLabel: "Reactions",
      reactAriaTemplate: "React with {emoji}",
      reactCountAriaTemplate: "React with {emoji}; {count} reactions",
      reply: "Reply",
      ratingAriaTemplate: "{rating} out of {maximum} stars",
      ratingValueTemplate: "{rating}/{maximum}",
      ratingMaximum: 5,
      attachmentListAriaLabel: "Attachments",
      attachmentNameTemplate: "Attachment {index}",
    },
    composer: {
      inputPlaceholder: "Write a reply…",
      label: "Your reply",
      submitButton: "Post reply",
      submitting: "Posting…",
      roleOptions: {
        issue: ["customer", "support"],
        review: ["customer", "business"],
        chat: ["user", "support"],
      },
      newCommentRole: {
        issue: "customer",
        review: "customer",
        chat: "user",
      },
    },
    chatSettings: {
      closeButton: "Close chat settings",
      eyebrow: "Assistant setup",
      title: "Chat provider",
      description: "Choose the provider and model used for this conversation.",
      triggerLabel: "Assistant",
      change: "Change",
      changeAriaTemplate: "Change provider {provider} and model {model}",
      chooseProvider: "Choose a provider",
      typingIndicator: "Assistant is typing",
    },
  },
  reactionEmojis: ["+1", "heart", "hooray"],
  showHeader: true,
  allowReplies: true,
  allowReactions: true,
  allowAttachments: true,
};

const copyableProps = JSON.stringify(sampleReviewThreadProps, null, 2);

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
    <ServerGridPreview
      gridName="Messages"
      Grid={MessagesGrid}
      rows={tableSamples.messages}
      labels={tableGridLabels}
      imageGalleryLabels={sampleProductImageGalleryLabels}
      copy={tableGridPreviewLabels}
      responseDelayMs={180}
      selectors={true}
    />
  ),
};

export const chatComponents: ComponentDoc[] = [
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
      { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives form interaction and submit payloads for host logging." },
      { name: "disabled / submitLabel", type: "boolean / string", required: false, description: "Disable editing or override the top-right submit label." },
    ],
    code: `import { AddEditMessage, messageFormTestData } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nexport default function MessageEditor() {\n  return <AddEditMessage testData={messageFormTestData} />;\n}`,
    render: () => <AddEditMessage testData={messageFormTestData} onCustomConsoleLog={logToShowcaseConsole} />,
  },
  messagesGridDoc,
  {
    id: "review-thread",
    name: "ReviewThread",
    category: "Chat",
    description: "A complete ThreadCraft discussion surface with review, issue, and chat modes; nested replies, reactions, attachments, paging, and a rich composer, styled in OpsCards green.",
    tags: ["ThreadCraft", "Reviews", "Discussions", "Replies"],
    props: [
      { name: "data", type: "ThreadCraftData", required: true, description: "Thread metadata, comments, author styling, and pagination state." },
      { name: "labels", type: "ThreadCraftLabels", required: true, description: "All visible copy and accessible names. labels.comment.ratingMaximum sets the star scale; ratingAriaTemplate and ratingValueTemplate accept {rating} and {maximum}." },
      { name: "reactionEmojis", type: "readonly string[]", required: true, description: "Caller-supplied reaction glyphs displayed for each comment." },
      { name: "variant", type: "'review' | 'issue' | 'chat'", required: false, default: "data.kind or 'review'", description: "Select the review, issue discussion, or chat presentation." },
      { name: "currentUser", type: "string", required: false, description: "Author name for comments created locally when the host does not supply a saved comment." },
      { name: "showHeader / showStreamHeading", type: "boolean", required: false, description: "Toggle the thread summary and stream title/count." },
      { name: "allowNewComments / allowReplies", type: "boolean", required: false, description: "Enable the composer and threaded replies." },
      { name: "allowReactions / allowEmoji / allowAttachments", type: "boolean", required: false, description: "Enable comment reactions and composer features." },
      { name: "showRating / allowRatingInput", type: "boolean", required: false, description: "Show review ratings and optionally collect ratings in the composer." },
      { name: "initialRootLimit / loadMoreCount", type: "number", required: false, description: "Control the number of root comments initially shown and loaded per page." },
      { name: "onLoadMore", type: "(request) => Promise<ThreadCraftLoadMoreResult>", required: false, description: "Load additional root comments from the host application." },
      { name: "onSubmitComment", type: "(payload) => Promise<ThreadCraftComment | void>", required: false, description: "Receive new comments and replies, including text, rating, identity, and attachments." },
      { name: "onReact", type: "(comment, emoji) => void", required: false, description: "Notify the host when a reaction is toggled." },
      { name: "identityFields", type: "ThreadCraftIdentityFields", required: false, description: "Add optional name and email fields to the composer." },
      { name: "controlledComments", type: "boolean", required: false, description: "Let the host own comment state and pass updated comments through data." },
      { name: "showChatProviderControls / chatProviders", type: "boolean / ThreadCraftChatProviderOption[]", required: false, description: "Enable optional provider and model selection for chat mode." },
    ],
    code: `import React from "react";
import { ReviewThread, type ReviewThreadProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ReviewThreadProps = ${copyableProps};

export default function ReviewThreadExample() {
  return <ReviewThread {...props} />;
}`,
    render: () => (
      <div style={{ width: "100%", maxWidth: 960 }}>
        <ReviewThread {...sampleReviewThreadProps} />
      </div>
    ),
  },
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
  description: "A ThreadCraft-powered review and discussion component, reusable messages inbox list, and enterprise communication grid.",
  components: chatComponents,
};
