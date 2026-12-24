import { ViewMessageDetails } from "@simplishelf/opscards";
import { fetchUserGroups, fetchUsers } from "../../../mockservices";
import { viewMessageData } from "../data/messageGrid-data";
import { sampleMessages, samplePriorityConfigs } from "../data/messagesListData";

const userRows = fetchUsers({ start: 0, end: 500 });
const userGroupRows = fetchUserGroups(0, 500);
const richSample = sampleMessages[0];

export default function ViewMessageDetailsExample(): JSX.Element {
  return (
    <ViewMessageDetails
      data={{
        ...viewMessageData,
        title: richSample.title,
        body: richSample.htmlContent ?? viewMessageData.body,
        channel: ["In-app", "Email", "SMS"],
        priority: "High",
        status: "Scheduled",
        senderRole: richSample.senderRole,
        senderCompany: richSample.senderCompany,
        senderAvatarUrl: richSample.senderAvatarUrl,
        attachments: [
          ...(richSample.attachments ?? []),
          {
            id: "att-3",
            name: "Customs-Manifest-2026.csv",
            sizeLabel: "148 KB",
            type: "text/csv",
            url: "#customs-manifest",
          },
          {
            id: "att-4",
            name: "Pallet-Layout-Toronto.png",
            sizeLabel: "1.6 MB",
            type: "image/png",
            url: "#pallet-layout",
          },
        ],
        recipientUserIds: userRows.slice(0, 18).map((user) => user.userId),
        recipientUserGroupIds: userGroupRows.slice(0, 6).map((group) => group.userGroupId),
      }}
      userRows={userRows}
      userGroupRows={userGroupRows}
      priorityConfigs={samplePriorityConfigs}
    />
  );
}
