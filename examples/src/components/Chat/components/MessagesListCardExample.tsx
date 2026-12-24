import { useState } from "react";
import { MessagesListCard, type MessagesListItem } from "@simplishelf/opscards";
import {
  sampleMessages,
  sampleMessagesLabels,
  samplePriorityConfigs,
} from "../data/messagesListData";

export default function MessagesListCardExample(): JSX.Element {
  const [items, setItems] = useState<MessagesListItem[]>(sampleMessages);
  const [visibleCount, setVisibleCount] = useState(10);

  const visibleMessages = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <MessagesListCard
      messages={visibleMessages}
      labels={sampleMessagesLabels}
      priorityConfigs={samplePriorityConfigs}
      totalCount={items.length}
      hasMore={hasMore}
      onSelect={(message) => {
        setItems((prev) =>
          prev.map((item) => (item.id === message.id ? { ...item, unread: false } : item)),
        );
        console.log("Selected message:", message.id);
      }}
      onDelete={(message) => {
        setItems((prev) => prev.filter((item) => item.id !== message.id));
        console.log("Delete message:", message.id);
      }}
      onLoadMore={() => {
        setVisibleCount((prev) => Math.min(prev + 5, items.length));
        console.log("Load more messages");
      }}
    />
  );
}
