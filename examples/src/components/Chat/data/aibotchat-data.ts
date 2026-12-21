import type { AIBotChatProps } from "@simplishelf/opscards";
import { chatLabels } from "./chat-labels";

export const aiBotChatProps: AIBotChatProps = {
  labels: chatLabels,
  reactionEmojis: [],
  currentUser: "Alex Morgan",
  showHeader: true,
  inputPlaceholder: "Ask the assistant…",
  submitButtonLabel: "Send",
  data: {
    id: "operations-assistant",
    kind: "chat",
    title: "Operations assistant",
    body: "Preview responses are available immediately. Add a provider key and load models for live replies.",
    comments: [
      { id: "ai-1", author: "Alex Morgan", authorType: "user", isMine: true,
        text: "Which orders need attention today?", createdAt: "2026-12-17T14:00:00Z" },
      { id: "ai-2", author: "Operations assistant", authorType: "assistant",
        text: "Three orders are awaiting approval and two shipments need a delivery update.",
        createdAt: "2026-12-17T14:00:03Z" },
    ],
  },
};
