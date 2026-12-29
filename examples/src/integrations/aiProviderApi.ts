/* Adapted from ThreadCraft examples/vite/src/aiProviderApi.ts.
MIT License

Copyright (c) 2026 Nahush Niraj Raichura
*/
import type { ThreadCraftChatModel } from "@simplishelf/opscards";
import secrets from "./exampleIntegrationDefaults";

export const DEFAULT_GEMINI_CONFIG = secrets.gemini;
export const DEFAULT_GROQ_CONFIG = secrets.groq;
export const DEFAULT_OPENAI_CONFIG = secrets.openai;
export const DEFAULT_ANTHROPIC_CONFIG = secrets.anthropic;
export const DEFAULT_GROK_CONFIG = secrets.grok;

export type ExampleAiProvider = "gemini" | "groq" | "openai" | "anthropic" | "grok";

export interface ExampleChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ExtendedChatModel extends ThreadCraftChatModel {
  contextWindow?: number;
  outputTokenLimit?: number;
}

export interface ProviderRateLimits {
  remainingRequests?: number;
  limitRequests?: number;
  remainingTokens?: number;
  limitTokens?: number;
  resetRequests?: string;
  resetTokens?: string;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface ProviderReplyResult {
  text: string;
  rateLimits?: ProviderRateLimits;
}

interface ProviderErrorPayload {
  error?: { message?: string } | string;
  message?: string;
}

const getErrorMessage = async (response: Response): Promise<string> => {
  let payload: ProviderErrorPayload = {};
  try {
    payload = (await response.json()) as ProviderErrorPayload;
  } catch {
    // Use the HTTP status when the provider does not return JSON.
  }
  const providerMessage =
    typeof payload.error === "string"
      ? payload.error
      : payload.error?.message ?? payload.message;
  return providerMessage || `Provider request failed with status ${response.status}.`;
};

const requestWithHeaders = async <T>(
  url: string,
  init: RequestInit,
): Promise<{ data: T; headers: Headers }> => {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(await getErrorMessage(response));
  const data = (await response.json()) as T;
  return { data, headers: response.headers };
};

const parseNum = (headers: Headers, key: string): number | undefined => {
  const raw = headers.get(key);
  if (raw == null || raw.trim() === "") return undefined;
  const num = Number(raw);
  return Number.isFinite(num) ? num : undefined;
};

interface OpenAiCompatModelResponse {
  data?: Array<{
    id?: string;
    active?: boolean;
    context_window?: number;
  }>;
}

interface GeminiModelResponse {
  models?: Array<{
    name?: string;
    baseModelId?: string;
    displayName?: string;
    supportedGenerationMethods?: string[];
    inputTokenLimit?: number;
    outputTokenLimit?: number;
  }>;
  nextPageToken?: string;
}

interface AnthropicModelResponse {
  data?: Array<{
    id?: string;
    display_name?: string;
  }>;
}

export const getDefaultApiKey = (provider: ExampleAiProvider): string => {
  switch (provider) {
    case "gemini":
      return DEFAULT_GEMINI_CONFIG.apiKey;
    case "groq":
      return DEFAULT_GROQ_CONFIG.apiKey;
    case "openai":
      return DEFAULT_OPENAI_CONFIG.apiKey;
    case "anthropic":
      return DEFAULT_ANTHROPIC_CONFIG.apiKey;
    case "grok":
      return DEFAULT_GROK_CONFIG.apiKey;
  }
};

const providerLabel = (provider: ExampleAiProvider): string => {
  switch (provider) {
    case "gemini":
      return "Gemini";
    case "groq":
      return "Groq";
    case "openai":
      return "OpenAI (ChatGPT)";
    case "anthropic":
      return "Anthropic (Claude)";
    case "grok":
      return "xAI (Grok)";
  }
};

export async function loadProviderModels(
  provider: ExampleAiProvider,
  apiKey?: string,
): Promise<ExtendedChatModel[]> {
  const resolvedKey = apiKey?.trim() || getDefaultApiKey(provider);
  if (!resolvedKey) throw new Error(`Enter a ${providerLabel(provider)} API key first.`);
  if (provider === "groq") return loadOpenAiCompatModels("https://api.groq.com/openai/v1/models", resolvedKey, "Groq");
  if (provider === "openai") return loadOpenAiModels(resolvedKey);
  if (provider === "grok") return loadOpenAiCompatModels("https://api.x.ai/v1/models", resolvedKey, "Grok");
  if (provider === "anthropic") return loadAnthropicModels(resolvedKey);
  return loadGeminiModels(resolvedKey);
}

const loadOpenAiCompatModels = async (
  url: string,
  apiKey: string,
  label: string,
): Promise<ExtendedChatModel[]> => {
  const { data: result } = await requestWithHeaders<OpenAiCompatModelResponse>(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const models = (result.data ?? [])
    .filter((model) => model.id && model.active !== false)
    .filter((model) => !/(whisper|speech|tts|embedding|guard|prompt-guard|image|video)/i.test(model.id ?? ""))
    .map((model) => ({
      id: model.id as string,
      label: model.id as string,
      contextWindow: model.context_window,
    }))
    .sort((left, right) => left.id.localeCompare(right.id));
  if (models.length === 0) throw new Error(`No active text chat models were returned for this ${label} key.`);
  return models;
};

const loadOpenAiModels = async (apiKey: string): Promise<ExtendedChatModel[]> => {
  const { data: result } = await requestWithHeaders<OpenAiCompatModelResponse>(
    "https://api.openai.com/v1/models",
    { headers: { Authorization: `Bearer ${apiKey}` } },
  );
  const models = (result.data ?? [])
    .filter((model) => model.id)
    .filter((model) => /^(gpt-|o1|o3|o4|chatgpt-)/i.test(model.id ?? ""))
    .filter((model) => !/(audio|realtime|transcribe|tts|whisper|embedding|image|search)/i.test(model.id ?? ""))
    .map((model) => ({
      id: model.id as string,
      label: model.id as string,
      contextWindow: model.context_window ?? 128_000,
    }))
    .sort((left, right) => left.id.localeCompare(right.id));
  if (models.length === 0) throw new Error("No chat models were returned for this OpenAI key.");
  return models;
};

const loadAnthropicModels = async (apiKey: string): Promise<ExtendedChatModel[]> => {
  const { data: result } = await requestWithHeaders<AnthropicModelResponse>(
    "https://api.anthropic.com/v1/models",
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
    },
  );
  const models = (result.data ?? [])
    .filter((model) => model.id)
    .map((model) => ({
      id: model.id as string,
      label: model.display_name ? `${model.display_name} (${model.id})` : (model.id as string),
      contextWindow: 200_000,
    }))
    .sort((left, right) => left.id.localeCompare(right.id));
  if (models.length === 0) throw new Error("No Claude models were returned for this Anthropic key.");
  return models;
};

const loadGeminiModels = async (apiKey: string): Promise<ExtendedChatModel[]> => {
  const models: ExtendedChatModel[] = [];
  const seenIds = new Set<string>();
  await loadGeminiModelPage(apiKey, undefined, models, seenIds, 0);
  models.sort((left, right) => left.id.localeCompare(right.id));
  if (models.length === 0) {
    throw new Error("No Gemini models with text generation support were returned for this key.");
  }
  return models;
};

const loadGeminiModelPage = async (
  apiKey: string,
  pageToken: string | undefined,
  models: ExtendedChatModel[],
  seenIds: Set<string>,
  pageCount: number,
): Promise<void> => {
  const url = new URL("https://generativelanguage.googleapis.com/v1beta/models");
  url.searchParams.set("pageSize", "1000");
  if (pageToken) url.searchParams.set("pageToken", pageToken);
  const { data: page } = await requestWithHeaders<GeminiModelResponse>(url.toString(), {
    headers: { "x-goog-api-key": apiKey },
  });
  for (const model of page.models ?? []) {
    if (!model.supportedGenerationMethods?.includes("generateContent")) continue;
    const id = model.baseModelId ?? model.name?.replace(/^models\//, "");
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);
    models.push({
      id,
      label: model.displayName ? `${model.displayName} (${id})` : id,
      contextWindow: model.inputTokenLimit,
      outputTokenLimit: model.outputTokenLimit,
    });
  }
  if (page.nextPageToken && pageCount < 9) {
    await loadGeminiModelPage(apiKey, page.nextPageToken, models, seenIds, pageCount + 1);
  }
};

interface GeminiGenerationResponse {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
}

interface OpenAiCompatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

interface AnthropicMessageResponse {
  content?: Array<{ type?: string; text?: string }>;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
  };
}

export async function generateProviderReply(
  provider: ExampleAiProvider,
  model: string,
  apiKey: string | undefined,
  history: ExampleChatMessage[],
): Promise<ProviderReplyResult> {
  const resolvedKey = apiKey?.trim() || getDefaultApiKey(provider);
  if (!resolvedKey) throw new Error("Enter an API key before sending a message.");
  if (!model) throw new Error("Load models and choose one before sending a message.");

  if (provider === "gemini") {
    const { data: result } = await requestWithHeaders<GeminiGenerationResponse>(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": resolvedKey,
        },
        body: JSON.stringify({
          contents: history.map(({ role, content }) => ({
            role: role === "assistant" ? "model" : "user",
            parts: [{ text: content }],
          })),
        }),
      },
    );
    const text = result.candidates?.[0]?.content?.parts
      ?.map(({ text: part }) => part ?? "")
      .join("")
      .trim();
    if (!text) throw new Error("Gemini returned an empty response. Try a different model or prompt.");
    return {
      text,
      rateLimits: {
        promptTokens: result.usageMetadata?.promptTokenCount,
        completionTokens: result.usageMetadata?.candidatesTokenCount,
        totalTokens: result.usageMetadata?.totalTokenCount,
      },
    };
  }

  if (provider === "anthropic") {
    const { data: result, headers } = await requestWithHeaders<AnthropicMessageResponse>(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": resolvedKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
      },
    );
    const text = result.content
      ?.filter((part) => part.type === "text" && part.text)
      .map((part) => part.text ?? "")
      .join("\n")
      .trim();
    if (!text) throw new Error("Claude returned an empty response. Try a different model or prompt.");
    const promptTokens = result.usage?.input_tokens;
    const completionTokens = result.usage?.output_tokens;
    return {
      text,
      rateLimits: {
        remainingRequests: parseNum(headers, "anthropic-ratelimit-requests-remaining"),
        limitRequests: parseNum(headers, "anthropic-ratelimit-requests-limit"),
        remainingTokens: parseNum(headers, "anthropic-ratelimit-tokens-remaining"),
        limitTokens: parseNum(headers, "anthropic-ratelimit-tokens-limit"),
        resetRequests: headers.get("anthropic-ratelimit-requests-reset") ?? undefined,
        resetTokens: headers.get("anthropic-ratelimit-tokens-reset") ?? undefined,
        promptTokens,
        completionTokens,
        totalTokens:
          promptTokens != null && completionTokens != null ? promptTokens + completionTokens : undefined,
      },
    };
  }

  const endpoint =
    provider === "openai"
      ? "https://api.openai.com/v1/chat/completions"
      : provider === "grok"
        ? "https://api.x.ai/v1/chat/completions"
        : "https://api.groq.com/openai/v1/chat/completions";

  const { data: result, headers } = await requestWithHeaders<OpenAiCompatCompletionResponse>(
    endpoint,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resolvedKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: history.map(({ role, content }) => ({ role, content })),
      }),
    },
  );
  const text = result.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error(`${providerLabel(provider)} returned an empty response. Try a different model or prompt.`);
  return {
    text,
    rateLimits: {
      remainingRequests: parseNum(headers, "x-ratelimit-remaining-requests"),
      limitRequests: parseNum(headers, "x-ratelimit-limit-requests"),
      remainingTokens: parseNum(headers, "x-ratelimit-remaining-tokens"),
      limitTokens: parseNum(headers, "x-ratelimit-limit-tokens"),
      resetRequests: headers.get("x-ratelimit-reset-requests") ?? undefined,
      resetTokens: headers.get("x-ratelimit-reset-tokens") ?? undefined,
      promptTokens: result.usage?.prompt_tokens,
      completionTokens: result.usage?.completion_tokens,
      totalTokens: result.usage?.total_tokens,
    },
  };
}
