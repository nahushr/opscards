import { toast, type AddEditMessageProps, type AddEditMessageValues } from "@simplishelf/opscards";
import { fetchUserGroups, fetchUsers } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const userRows = fetchUsers({ start: 0, end: 500 });
const userGroupRows = fetchUserGroups(0, 500);

export const messageFormTestData: Partial<AddEditMessageValues> = {
  messageId: "MSG-2026-2048",
  recipientUserIds: userRows.slice(0, 3).map((user) => user.userId),
  recipientUserGroupIds: userGroupRows.slice(0, 2).map((group) => group.userGroupId),
  title: "Confirm delivery appointment for PO-2026-1048",
  body: "<p>The shipment is scheduled for December 5. Please confirm the receiving appointment and dock assignment.</p>",
  channel: ["In-app", "Email"],
  priority: "High",
  status: "Draft",
  scheduledAt: { dateTime: new Date("2026-12-05T09:00:00"), timezone: "Asia/Kolkata" },
  timezone: "Asia/Kolkata",
  notes: "Confirm the receiving appointment before sending the final schedule.",
};

export const addEditMessageProps: AddEditMessageProps = {
  userRows,
  userGroupRows,
  testData: messageFormTestData,
  testId: "add-edit-message-example",
  onSubmit: (values) => {
    logToShowcaseConsole(
      {
        messageId: values.messageId,
        title: values.title,
        channel: values.channel,
        recipientUserIds: values.recipientUserIds,
        recipientUserGroupIds: values.recipientUserGroupIds,
        scheduledAt: values.scheduledAt.dateTime?.toISOString() ?? null,
        timezone: values.scheduledAt.timezone,
        notes: values.notes,
      },
      "[AddEditMessage] submit",
    );
    toast.success(`Saved message for ${values.recipientUserIds.length} user(s) and ${values.recipientUserGroupIds.length} group(s).`);
  },
};
