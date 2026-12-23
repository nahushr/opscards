import { useMemo, useRef } from "react";
import { Chat } from "@simplishelf/opscards";
import { createMockChatService } from "../../../mockservices/mockChatService";
import { searchGifs } from "../../../integrations/giphyService";
import { chatPageSize, initialChatMessages } from "../data/chat-messages";
import { chatProps } from "../data/chat-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function ChatExample(): JSX.Element {
  const service = useMemo(() => createMockChatService(), []);
  const oldestId = useRef(initialChatMessages[0].id);
  return (
    <div style={{ height: 720, width: "100%", maxWidth: 960, margin: "0 auto" }}>
      <Chat {...chatProps} initialRootLimit={chatPageSize} loadMoreCount={chatPageSize}
        allowGif
        onSearchGifs={searchGifs}
        loadMoreLabel="Load older messages"
        onLoadMore={async ({ limit }) => {
          const page = await service.getOlderMessages(oldestId.current, limit);
          if (page.comments[0]) oldestId.current = page.comments[0].id;
          logToShowcaseConsole(`[Chat] Loaded ${page.comments.length} older messages`);
          return page;
        }}
        onSubmitComment={payload => {
          logToShowcaseConsole(`[Chat] ${JSON.stringify(payload)}`);
          return service.sendMessage(payload);
        }}
        onReact={(message, emoji) => logToShowcaseConsole(`[Chat] ${emoji} on ${message.id}`)}
      />
    </div>
  );
}
