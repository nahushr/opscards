import type {
  AIBotChatModelOption,
  AIBotChatProviderOption,
  AIBotChatSendRequest,
  AIBotChatSendResult,
  AIBotChatSession,
} from "@simplishelf/opscards";
import {
  generateProviderReply,
  getDefaultApiKey,
  loadProviderModels,
  type ExampleAiProvider,
} from "../integrations/aiProviderApi";

export const AI_CHAT_PROVIDERS: readonly AIBotChatProviderOption[] = [
  { id: "groq", label: "Groq", preferredModelMatch: "llama-3.3-70b" },
  { id: "gemini", label: "Google Gemini", preferredModelMatch: "flash" },
  { id: "openai", label: "ChatGPT (OpenAI)", preferredModelMatch: "gpt-4o-mini" },
  { id: "anthropic", label: "Claude (Anthropic)", preferredModelMatch: "sonnet" },
  { id: "grok", label: "Grok (xAI)", preferredModelMatch: "grok-3" },
];

/**
 * Mock AI chat service representing the host backend API where provider keys live.
 * Keeps keys completely out of React components so `AIBotChat` stays pure plug-and-play.
 */
export function createMockAiChatService(seedSessions: readonly AIBotChatSession[] = []) {
  return {
    getInitialSessions: (): readonly AIBotChatSession[] => seedSessions,
    getProviders: (): readonly AIBotChatProviderOption[] => AI_CHAT_PROVIDERS,

    async loadModels(providerId: string): Promise<AIBotChatModelOption[]> {
      const provider = providerId as ExampleAiProvider;
      return loadProviderModels(provider, getDefaultApiKey(provider));
    },

    async sendMessage(request: AIBotChatSendRequest): Promise<AIBotChatSendResult> {
      const provider = request.provider as ExampleAiProvider;
      return generateProviderReply(
        provider,
        request.model,
        getDefaultApiKey(provider),
        request.history,
      );
    },
  };
}
