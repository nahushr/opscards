import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ReviewThread,
  type ReviewThreadProps,
} from "@simplishelf/opscards";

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

export const chatComponents: ComponentDoc[] = [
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
];

export const chatCategory: FeatureGroup = {
  id: "Chat",
  name: "Chat & Discussions",
  icon: "chat",
  badge: "1 Card",
  description: "One complete, ThreadCraft-powered review and discussion component.",
  components: chatComponents,
};
