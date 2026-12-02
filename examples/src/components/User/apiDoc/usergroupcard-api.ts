import type { ComponentDoc } from "../../../types";

export const userGroupCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "user-group-card",
  name: "UserGroupCard",
  description: "Reusable team user-group identity card showing its name, group code, description, and membership count.",
  tags: ["Security", "Roles", "Membership"],
  props: [
    { name: "name", type: "ReactNode", required: true, description: "Role group display name." },
    { name: "description / code / memberCount / metadata / icon", type: "ReactNode / string / number", required: false, description: "Optional group summary details, internal code, count, and leading icon." },
    { name: "labels", type: "Partial<UserGroupCardLabels>", required: false, description: "Optional label overrides; defaults to `DEFAULT_USER_GROUP_CARD_LABELS`." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
