import type { ComponentDoc } from "../../../types";

export const viewUserGroupDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-user-group-details",
  name: "ViewUserGroupDetails",
  description: "Full-width enterprise master-card user group details view showing group purpose, assigned members, inherited permissions matrix, operational guidelines, and audit trail.",
  tags: ["User Groups", "Details", "Master Cards", "RBAC"],
  props: [
    { name: "data", type: "ViewUserGroupDetailsData", required: true, description: "Group data including profile, members, permissions, notes, and audit metadata." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "labels", type: "Partial<ViewIdentityLabels>", required: false, description: "Optional copy overrides; defaults to `DEFAULT_VIEW_USER_GROUP_LABELS`." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root class name, inline style (defaults to full width), and test ID (`data-testid` / `data-test-id`)." },
  ],
};
