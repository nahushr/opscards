import type { ThreadCraftComment } from "@simplishelf/opscards";

const earlier: ThreadCraftComment[] = Array.from({ length: 12 }, (_, index) => ({
  id: `history-${index + 1}`,
  author: index % 2 ? "Alex Morgan" : "Sofia Bennett",
  authorType: index % 2 ? "user" : "support",
  isMine: Boolean(index % 2),
  createdAt: new Date(Date.UTC(2026, 11, 17, 12, index * 5)).toISOString(),
  text: [
    "The receiving schedule is ready for review.",
    "I’ll check the open purchase orders.",
    "Dock 4 is available for the first delivery.",
    "The carrier confirmed the arrival window.",
  ][index % 4],
}));

const recent: ThreadCraftComment[] = [
      { id: "team-1", author: "Sofia Bennett", authorType: "support", isMine: false,
        text: "The morning shipment has arrived at dock 4.", createdAt: "2026-12-17T14:00:00Z",
        reactions: { "👍": 2 } },
      { id: "team-2", author: "Alex Morgan", authorType: "user", isMine: true,
        text: "Thanks! I’ll check the quantities now.", createdAt: "2026-12-17T14:02:00Z" },
      { id: "team-3", author: "Sofia Bennett", authorType: "support", isMine: false,
        text: "I’ll send the receiving report once it’s ready.", createdAt: "2026-12-17T14:04:00Z" },
      { id: "team-4", author: "Alex Morgan", authorType: "user", isMine: true,
        text: "Quantities match the purchase order. We can move the pallets to storage.", createdAt: "2026-12-17T14:08:00Z" },
      { id: "team-5", author: "Sofia Bennett", authorType: "support", isMine: false,
        text: "Great, I’ll notify the inventory team.", createdAt: "2026-12-17T14:10:00Z" },
    ]

export const mockChatMessages = [...earlier, ...recent];
export const chatPageSize = 5;
export const initialChatMessages = mockChatMessages.slice(-chatPageSize);
