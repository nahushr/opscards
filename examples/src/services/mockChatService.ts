import type { ThreadCraftComment, ThreadCraftId, ThreadCraftSubmitPayload } from "@simplishelf/opscards";
import { chatPageSize, mockChatMessages } from "../components/Chat/data/chat-messages";

const wait = () => new Promise<void>(resolve => setTimeout(resolve, 250));

/** In-memory conversation service with stable message cursors. */
export function createMockChatService() {
  const messages: ThreadCraftComment[] = mockChatMessages.map(message => ({ ...message }));
  let sequence = 0;
  return {
    async getOlderMessages(beforeId: ThreadCraftId, limit = chatPageSize) {
      await wait();
      const index = messages.findIndex(message => String(message.id) === String(beforeId));
      if (index < 0) throw new Error("The message cursor was not found.");
      const start = Math.max(0, index - Math.max(1, limit));
      return { comments: messages.slice(start, index), hasMore: start > 0 };
    },
    async sendMessage(payload: ThreadCraftSubmitPayload): Promise<ThreadCraftComment> {
      await wait();
      const message: ThreadCraftComment = {
        id: `local-${Date.now()}-${++sequence}`,
        author: "Alex Morgan",
        authorType: "user",
        isMine: true,
        text: payload.text,
        attachments: payload.attachments,
        quotedCommentId: payload.quotedCommentId,
        quotedAuthor: payload.quotedAuthor,
        quotedText: payload.quotedText,
        createdAt: new Date().toISOString(),
      };
      messages.push(message);
      return message;
    },
  };
}
