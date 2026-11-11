import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ReviewThread,
  CommentThread,
  DiscussionHeader,
  ChatTypingIndicator,
  CommentAttachments,
} from "@simplishelf/opscards";
import { sampleChatThread } from "./data";

export const chatComponents: ComponentDoc[] = [
  {
    id: "review-thread",
    name: "ReviewThread",
    category: "Chat",
    description: "End-to-end review and discussion thread manager featuring interactive star ratings, comment posting, and reply threads.",
    tags: ["Reviews", "Discussion", "Replies"],
    props: [
      { name: "data", type: "ThreadCraftData", required: true, description: "Thread data with title, author, and comments array." },
      { name: "showHeader", type: "boolean", required: false, default: "true", description: "Shows thread header banner." },
      { name: "allowReplies", type: "boolean", required: false, default: "true", description: "Allows nested replies." },
      { name: "showRating", type: "boolean", required: false, default: "true", description: "Displays 5-star ratings." },
    ],
    code: `import React from "react";
import { ReviewThread } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const thread = {
  id: "thread-8819",
  title: "Purchase Order #PO-8819 Quality Inspection",
  author: "Elena Rostova",
  createdAt: "2026-10-18T14:30:00Z",
  status: "In Progress",
  comments: [
    {
      id: 1,
      author: "Elena Rostova",
      content: "All 24 units have passed waterproof tape sealing inspection.",
      createdAt: "2026-10-18T14:32:00Z",
      rating: 5,
    },
  ],
};

export default function ReviewThreadExample() {
  return (
    <div style={{ maxWidth: 540 }}>
      <ReviewThread data={thread as any} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 540 }}>
        <ReviewThread data={sampleChatThread as any} />
      </div>
    ),
  },
  {
    id: "comment-thread",
    name: "CommentThread",
    category: "Chat",
    description: "Reusable comment and reply card with author details, reactions, and role-based card colors.",
    tags: ["Comment", "Reply Card", "Reactions"],
    props: [
      { name: "comment", type: "ThreadCraftComment", required: true, description: "Comment object." },
      { name: "showRating", type: "boolean", required: false, default: "false", description: "Show star rating." },
      { name: "allowReplies", type: "boolean", required: false, default: "true", description: "Show reply button." },
      { name: "allowReactions", type: "boolean", required: false, default: "true", description: "Show reaction emoji bar." },
    ],
    code: `import React from "react";
import { CommentThread } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const comment = {
  id: 1,
  author: "Elena Rostova",
  authorType: "customer",
  text: "All 24 units of Thermal Shell Parka passed inspection.",
  createdAt: "2026-10-18T14:32:00Z",
  rating: 5,
  replies: [
    {
      id: 2,
      author: "ARC-OPS APPAREL",
      authorType: "business",
      text: "Thanks for confirming. The inspection certificate is attached to this order.",
      createdAt: "2026-10-18T14:42:00Z",
    },
  ],
};

const authorTypeStyles = {
  business: {
    label: "Store",
    icon: "🏬",
    color: "#175cd3",
    backgroundColor: "#eff8ff",
    borderColor: "#b2ddff",
    cardColor: "#eff8ff",
    cardBorderColor: "#b2ddff",
    cardTextColor: "#1849a9",
  },
};

export default function CommentThreadExample() {
  return (
    <div style={{ maxWidth: 500 }}>
      <CommentThread
        comment={comment}
        authorTypeStyles={authorTypeStyles}
        showRating
        allowReplies
        allowReactions
        variant="review"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 500 }}>
        <CommentThread
        comment={{
            id: 1,
            author: "Elena Rostova",
            authorType: "customer",
            text: "All 24 units of Thermal Shell Parka passed inspection.",
            createdAt: "2026-10-18T14:32:00Z",
            rating: 5,
            replies: [
              {
                id: 2,
                author: "ARC-OPS APPAREL",
                authorType: "business",
                isCustomer: false,
                text: "Thanks for confirming. The inspection certificate is attached to this order.",
                createdAt: "2026-10-18T14:42:00Z",
              },
            ],
          }}
          authorTypeStyles={{
            business: {
              label: "Store",
              icon: "🏬",
              color: "#175cd3",
              backgroundColor: "#eff8ff",
              borderColor: "#b2ddff",
              cardColor: "#eff8ff",
              cardBorderColor: "#b2ddff",
              cardTextColor: "#1849a9",
            },
          }}
          showRating
          allowReplies
          allowReactions
          variant="review"
        />
      </div>
    ),
  },
  {
    id: "discussion-header",
    name: "DiscussionHeader",
    category: "Chat",
    description: "Header summary bar for discussions showing topic, author name, timestamp, and active status badge.",
    tags: ["Header", "Discussion Status", "Topic"],
    props: [
      { name: "data", type: "ThreadCraftData", required: true, description: "Thread summary details." },
      { name: "variant", type: "'review' | 'chat' | 'issue'", required: false, default: "'review'", description: "Display style." },
    ],
    code: `import React from "react";
import { DiscussionHeader } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data = {
  id: 101,
  title: "Purchase Order #PO-8819 Quality Inspection",
  author: "Elena Rostova",
  createdAt: "2026-10-18T14:30:00Z",
  status: "In Progress",
};

export default function DiscussionHeaderExample() {
  return (
    <div style={{ maxWidth: 520 }}>
      <DiscussionHeader data={data as any} variant="issue" />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 520 }}>
        <DiscussionHeader
          data={{
            id: 101,
            title: "Purchase Order #PO-8819 Quality Inspection",
            author: "Elena Rostova",
            createdAt: "2026-10-18T14:30:00Z",
            status: "In Progress",
          } as any}
          variant="issue"
        />
      </div>
    ),
  },
  {
    id: "chat-typing-indicator",
    name: "ChatTypingIndicator",
    category: "Chat",
    description: "Three-dot animated pulsing bubble indicating active message composition by other team members or AI assistant.",
    tags: ["Typing", "Animation", "Live Status"],
    props: [],
    code: `import React from "react";
import { ChatTypingIndicator } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ChatTypingIndicatorExample() {
  return (
    <div style={{ padding: 16 }}>
      <ChatTypingIndicator />
    </div>
  );
}`,
    render: () => (
      <div style={{ padding: 16 }}>
        <ChatTypingIndicator />
      </div>
    ),
  },
  {
    id: "comment-attachments",
    name: "CommentAttachments",
    category: "Chat",
    description: "Attachment thumbnails and document links bar for comments supporting images, PDFs, and invoices.",
    tags: ["Attachments", "Files", "Inspection Photos"],
    props: [
      { name: "attachments", type: "any[]", required: true, description: "List of uploaded files." },
    ],
    code: `import React from "react";
import { CommentAttachments } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const attachments = [
  { url: "/products/quilted-jacket.jpg", name: "sealing-inspection.jpg", size: "1.2 MB" },
];

export default function CommentAttachmentsExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <CommentAttachments attachments={attachments as any} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <CommentAttachments
          attachments={[
            { url: "/products/quilted-jacket.jpg", name: "sealing-inspection.jpg", size: "1.2 MB" } as any,
          ]}
        />
      </div>
    ),
  },
];

export const chatCategory: FeatureGroup = {
  id: "Chat",
  name: "Chat & Discussions",
  icon: "chat",
  badge: "5 Cards",
  description: "Threaded review timelines, comment reply cards, typing animations, and attachment viewers.",
  components: chatComponents,
};
