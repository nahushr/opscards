import type { ComponentDoc } from "../../../types";

export const permissionCategoryCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "permission-category-card",
  name: "PermissionCategoryCard",
  description: "Expandable permission category groups that summarize granted access counts and reveal category permissions on click.",
  tags: ["Permissions", "Categories", "RBAC"],
  props: [
    { name: "categories", type: "PermissionCategoryGroup[]", required: false, description: "Permission categories rendered as expandable cards." },
    { name: "category / permissions", type: "string / PermissionCategoryPermission[]", required: false, description: "Single-category mode props when `categories` array is not supplied." },
    { name: "labels", type: "Partial<PermissionCategoryCardLabels>", required: false, description: "Optional label templates; defaults to `DEFAULT_PERMISSION_CATEGORY_CARD_LABELS`." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
