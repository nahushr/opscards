import { ThreadDiscussion } from "./ThreadDiscussion";
import type { ThreadCraftDiscussionProps } from "./types";

export type AIBotChatProps = Omit<ThreadCraftDiscussionProps, "variant" | "mode">;

/** Assistant conversation with optional host-supplied provider and model controls. */
export function AIBotChat(props: AIBotChatProps): JSX.Element {
  return (
    <ThreadDiscussion
      allowReplies={false}
      allowReactions={false}
      allowAttachments={false}
      allowEmoji={false}
      showStreamHeading={false}
      showChatProviderControls={Boolean(props.chatProviders?.length)}
      {...props}
      variant="chat"
    />
  );
}
