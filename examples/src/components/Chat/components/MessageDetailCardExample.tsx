import { MessageDetailCard } from "@simplishelf/opscards";
import {
  sampleMessages,
  sampleMessagesLabels,
  samplePriorityConfigs,
} from "../data/messagesListData";

export const sampleDetailMessage = sampleMessages[1];

export default function MessageDetailCardExample(): JSX.Element {
  return (
    <MessageDetailCard
      message={sampleDetailMessage}
      labels={sampleMessagesLabels}
      priorityConfigs={samplePriorityConfigs}
    />
  );
}
