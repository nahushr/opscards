export function formatDate(date: string | Date | undefined): string {
  if (!date) return "";
  try {
    return new Date(date).toLocaleString();
  } catch {
    return String(date);
  }
}
export function getInitials(name?: string): string {
  if (!name) return "?";
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}
export const REACTION_EMOJIS = ["👍", "❤️", "🔥", "🎉", "👀"];
export function normalizeReactions(reactions: any): Record<string, number> {
  return reactions ?? {};
}
export function isCustomerComment(commentOrRole?: any): boolean {
  if (!commentOrRole) return false;
  if (typeof commentOrRole === "string") return commentOrRole.toLowerCase() === "customer";
  return commentOrRole.authorType?.toLowerCase() === "customer" || commentOrRole.authorRole?.toLowerCase() === "customer";
}
