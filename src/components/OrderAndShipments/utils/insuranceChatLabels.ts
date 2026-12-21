import type { ThreadCraftLabels, ThreadCraftVariantLabels } from "../../Chat/types";

const conversation: ThreadCraftVariantLabels = {
  sectionTitle: "Claim conversation", sectionAriaLabel: "Claim conversation", commentNoun: "messages",
  emptyMessage: "No messages yet.", loadMore: "Load older messages", loadingMore: "Loading messages…",
  loadError: "Messages could not be loaded.", headerEyebrow: "Claim", issueHeaderEyebrowTemplate: "Claim {id}",
  defaultHeaderTitle: "Claim conversation", headerAuthorLabel: "Opened by", externalLinkLabel: "Open claim",
};

export const insuranceChatLabels: ThreadCraftLabels = {
  variants: { issue: conversation, review: conversation, chat: conversation },
  currentUserFallback: "You", anonymousAuthor: "Figural support",
  comment: {
    reactionsAriaLabel: "Reactions", reactAriaTemplate: "React with {emoji}",
    reactCountAriaTemplate: "React with {emoji}; {count} reactions", reply: "Reply",
    ratingAriaTemplate: "{rating} out of {maximum} stars", ratingValueTemplate: "{rating}/{maximum}",
    ratingMaximum: 5, attachmentListAriaLabel: "Attachments", attachmentNameTemplate: "Attachment {index}",
  },
  composer: {
    inputPlaceholder: "Write a message to Figural…", label: "Message", submitButton: "Send",
    submitting: "Sending…", roleOptions: { issue: ["user"], review: ["user"], chat: ["user"] },
    newCommentRole: { issue: "user", review: "user", chat: "user" },
  },
  chatSettings: {
    closeButton: "Close", eyebrow: "Settings", title: "Chat settings", description: "Conversation settings",
    triggerLabel: "Settings", change: "Change", changeAriaTemplate: "Change {provider} {model}",
    chooseProvider: "Choose a provider", typingIndicator: "Typing…",
  },
};
