import { useMemo } from "react";
import { AIBotChat, type AIBotChatSession } from "@simplishelf/opscards";
import { aiBotChatProps } from "../data/aibotchat-data";
import { createMockAiChatService } from "../../../mockservices/mockAiChatService";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const INITIAL_SESSIONS: readonly AIBotChatSession[] = [
  {
    id: "session-ops-today",
    title: "Orders needing attention",
    updatedAt: "2026-12-23T15:10:00.000Z",
    provider: "groq",
    comments: aiBotChatProps.data.comments,
  },
  {
    id: "session-shipping-delays",
    title: "Austin hub carrier delays",
    updatedAt: "2026-12-22T18:45:00.000Z",
    provider: "gemini",
    comments: [
      { id: "seed-ship-1", author: "Alex Morgan", authorType: "user", isMine: true, text: "Are there any delayed UPS shipments out of Austin today?", createdAt: "2026-12-22T18:44:00.000Z" },
      { id: "seed-ship-2", author: "Operations assistant", authorType: "assistant", text: "2 UPS Ground parcels from Austin Central Hub are delayed ~1 day due to weather. Both customers have been notified.", createdAt: "2026-12-22T18:45:00.000Z" },
    ],
  },
];

export default function AIBotChatExample(): JSX.Element {
  const aiService = useMemo(() => createMockAiChatService(INITIAL_SESSIONS), []);

  return (
    <AIBotChat
      {...aiBotChatProps}
      initialSessions={aiService.getInitialSessions()}
      providers={aiService.getProviders()}
      defaultProvider="groq"
      onLoadModels={(providerId) => aiService.loadModels(providerId)}
      onSendMessage={(req) => {
        logToShowcaseConsole(`[AIBotChat] ${req.provider}/${req.model} (${req.history.length} msgs context)`);
        return aiService.sendMessage(req);
      }}
    />
  );
}
