import type { ComponentDoc } from "../../../types";

export const aiBotChatApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "ai-bot-chat",
  name: "AIBotChat",
  description: "Assistant chat with the shared conversation layout, typing indicator, optional provider settings and host-managed responses.",
  tags: ["Chat", "AI", "Assistant"],
  props: [
    { name: "data / labels", type: "ThreadCraftData / ThreadCraftLabels", required: true, description: "Conversation history and localized labels." },
    { name: "chatProviders", type: "ThreadCraftChatProviderOption[]", required: false, description: "Provider choices and optional model lists." },
    { name: "showChatProviderControls / showChatApiKeyInput", type: "boolean", required: false, description: "Control provider settings and key entry." },
    { name: "selectedChatProvider / selectedChatModel", type: "string", required: false, description: "Controlled provider and model selection." },
    { name: "onChatProviderChange / onChatModelChange / onChatApiKeyChange", type: "callbacks", required: false, description: "Receive settings changes. Keys remain in host memory." },
    { name: "onLoadChatModels", type: "(request) => Promise<ThreadCraftChatModel[]>", required: false, description: "Load models for the selected provider." },
    { name: "onSubmitComment", type: "(payload) => Promise<ThreadCraftComment | void>", required: false, description: "Send a prompt with the selected provider and model. Use controlledComments to render assistant responses from the host." },
    { name: "typingIndicator / isSubmitting / controlledComments", type: "boolean", required: false, description: "Show progress and synchronize host-managed messages." },
  ],
  dataSchema: {
    name: "AIBotChatProps",
    description: "AI Bot Chat uses the shared discussion contract with assistant defaults.",
    typescriptInterface: 'export type AIBotChatProps = Omit<ThreadCraftDiscussionProps, "variant" | "mode">;',
  },
};
