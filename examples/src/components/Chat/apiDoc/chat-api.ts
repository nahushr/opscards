import type { ComponentDoc } from "../../../types";

export const chatApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "chat",
  name: "Chat",
  description: "Participant chat with shared discussion bubbles, avatars, a message composer, attachments and optional older-message paging.",
  tags: ["Chat", "Messages", "Conversation"],
  props: [
    { name: "reactionEmojis", type: "readonly string[]", required: false, description: "Quick reactions. Defaults to five common emojis." },
    { name: "allowEmoji / allowReactions / allowCustomReactions", type: "boolean", required: false, default: "true", description: "Enable emoji composition and message reactions." },
    { name: "background", type: "ChatBackground", required: false, description: 'Conversation background. Use { type: "color", value: "#edf5f1" } or { type: "image", src: "/chat-wallpaper.jpg" }.' },
    { name: "className / style", type: "string / CSSProperties", required: false, description: "Style or resize the outer conversation card." },
    { name: "data", type: "ThreadCraftData", required: true, description: "Conversation title and chronological messages. Set isMine on each message to align the current participant’s messages." },
    { name: "labels", type: "ThreadCraftLabels", required: true, description: "Localized labels and accessibility text." },
    { name: "currentUser", type: "string", required: false, description: "Name used for locally created messages." },
    { name: "onSubmitComment", type: "(payload) => Promise<ThreadCraftComment | void>", required: false, description: "Persist a message and optionally return the saved record." },
    { name: "onLoadMore", type: "(request) => Promise<ThreadCraftLoadMoreResult>", required: false, description: "Load older messages." },
    { name: "controlledComments / allowAttachments / typingIndicator", type: "boolean", required: false, description: "Control host-managed messages, attachments and typing status." },
  ],
  dataSchema: {
    name: "ChatProps",
    description: "Chat uses the shared discussion contract with the chat layout.",
    typescriptInterface: 'export type ChatBackground = { type: "color"; value: string } | { type: "image"; src: string; size?: CSSProperties["backgroundSize"]; position?: CSSProperties["backgroundPosition"]; repeat?: CSSProperties["backgroundRepeat"] };\nexport type ChatProps = Omit<ThreadCraftDiscussionProps, "variant" | "mode" | "reactionEmojis"> & { reactionEmojis?: readonly string[]; background?: ChatBackground; className?: string; style?: CSSProperties };',
  },
};
