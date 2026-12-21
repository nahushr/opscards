import type { CSSProperties } from "react";
import { ThreadDiscussion } from "./ThreadDiscussion";
import type { ThreadCraftDiscussionProps } from "./types";
import styles from "../../styles/chat.module.scss";

export type ChatProps = Omit<ThreadCraftDiscussionProps, "variant" | "mode" | "reactionEmojis"> & {
  reactionEmojis?: readonly string[];
  /** Conversation background, supplied as a CSS color or an image source. */
  background?: ChatBackground;
  className?: string;
  style?: CSSProperties;
};

export type ChatBackground =
  | { type: "color"; value: string }
  | {
      type: "image";
      src: string;
      size?: CSSProperties["backgroundSize"];
      position?: CSSProperties["backgroundPosition"];
      repeat?: CSSProperties["backgroundRepeat"];
    };

const defaultChatReactions = ["+1", "heart", "hooray", "laugh", "eyes"];

/** Participant conversation using the shared discussion bubbles and composer. */
export function Chat({
  reactionEmojis = defaultChatReactions,
  background,
  className,
  style,
  ...props
}: ChatProps): JSX.Element {
  const backgroundValue = background?.type === "color"
    ? background.value
    : background
      ? `url(${JSON.stringify(background.src)}) ${background.position ?? "center"} / ${background.size ?? "cover"} ${background.repeat ?? "no-repeat"}`
      : undefined;
  const chatStyle = {
    ...style,
    ...(backgroundValue ? { "--tc-chat-conversation-background": backgroundValue } : {}),
  } as CSSProperties;

  return (
    <div className={[styles.chatCard, className].filter(Boolean).join(" ")} style={chatStyle}>
      <ThreadDiscussion
        allowReplies
        allowEmoji
        allowReactions
        allowCustomReactions
        {...props}
        reactionEmojis={reactionEmojis}
        variant="chat"
      />
    </div>
  );
}
