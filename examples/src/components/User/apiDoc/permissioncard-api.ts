import type { ComponentDoc } from "../../../types";

export const permissionCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "permission-card",
  name: "PermissionCard",
  description: "Permission cards showing enabled and disabled access across catalog, inventory, and purchasing actions.",
  tags: ["Permissions", "RBAC", "Access Control"],
  props: [
    { name: "permissions", type: "PermissionCardPermission[]", required: false, description: "Array of permission records (`code`, `name`, `description`, `enabled`) for list mode." },
    { name: "code / name / description / enabled", type: "string / boolean", required: false, description: "Single-card mode props when `permissions` is not passed." },
    { name: "labels", type: "Partial<PermissionCardLabels>", required: false, description: "Optional state labels; defaults to `DEFAULT_PERMISSION_CARD_LABELS`." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
