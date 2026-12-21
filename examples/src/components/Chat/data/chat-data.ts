import type { ChatProps } from "@simplishelf/opscards";
import { initialChatMessages } from "./chat-messages";
import { chatLabels } from "./chat-labels";

export const chatProps: ChatProps = {
  labels: chatLabels,
  background: { type: "color", value: "#edf5f1" },
  currentUser: "Alex Morgan",
  showStreamHeading: false,
  inputPlaceholder: "Write a message…",
  submitButtonLabel: "Send",
  data: {
    id: "warehouse-team",
    kind: "chat",
    title: "Warehouse team",
    body: "Coordinate today’s receiving schedule.",
    comments: initialChatMessages,
    hasMore: true,
  },
};
