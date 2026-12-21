import { ThreadDiscussion } from "../Chat/ThreadDiscussion";
import { getReactionEmoji } from "../Chat/threadReactions";
import type { ThreadCraftDiscussionProps } from "../Chat/types";

/** Product reviews with customer and store access modes. */
export type ProductReviewProps = Omit<ThreadCraftDiscussionProps, "variant" | "reactionEmojis"> & {
  /** Up to five quick reactions. Remaining slots use the default choices. */
  reactionEmojis?: readonly string[];
};

const defaultReviewReactions = ["+1", "heart", "hooray", "laugh", "eyes"];

export function ProductReview({ reactionEmojis = [], ...props }: ProductReviewProps): JSX.Element {
  const quickReactions = new Map<string, string>();
  for (const emoji of [...reactionEmojis, ...defaultReviewReactions]) {
    const glyph = getReactionEmoji(emoji);
    if (!quickReactions.has(glyph)) quickReactions.set(glyph, emoji);
    if (quickReactions.size === 5) break;
  }

  return <ThreadDiscussion {...props} reactionEmojis={[...quickReactions.values()]} variant="review" />;
}
