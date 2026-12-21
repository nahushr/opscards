import type { ThreadCraftComment } from "./types";

const REACTION_ALIASES: Record<string, string> = {
  "+1": "👍",
  "-1": "👎",
  laugh: "😂",
  hooray: "🎉",
  confused: "🤔",
  heart: "❤️",
  rocket: "🚀",
  eyes: "👀",
};

export const getReactionEmoji = (reaction: string): string => REACTION_ALIASES[reaction] ?? reaction;

export const normalizeReactions = (
  reactions: Record<string, number> = {},
): Record<string, number> =>
  Object.entries(reactions).reduce<Record<string, number>>(
    (normalized, [reaction, count]) => {
      const emoji = getReactionEmoji(reaction);
      normalized[emoji] = (normalized[emoji] || 0) + count;
      return normalized;
    },
    {},
  );

export const isCustomerComment = (comment: ThreadCraftComment): boolean => {
  const authorType = comment.authorType?.toLowerCase();
  return Boolean(comment.isCustomer || comment.isMine) ||
    authorType === "customer" || authorType === "user" || authorType === "bot";
};
