import type { ComponentDoc } from "../../../types";

export const addEditUserGroupApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-user-group",
  name: "AddEditUserGroup",
  description: "Create or edit identity groups with editable member and permission selections inside OpsCards-owned profile and access cards.",
  tags: ["User Groups", "Identity", "Permissions", "PolyForm"],
  props: [
    { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditUserGroupValues>', required: false, description: "Select create or edit mode and optionally preload a group." },
    { name: "memberOptions / permissionOptions", type: "string[] / { value: string; label: string }[]", required: false, description: "Provide live member and permission choices." },
    { name: "testData", type: "Partial<AddEditUserGroupValues>", required: false, description: "Payload used by Fill test data." },
    { name: "onSubmit / disabled", type: "(values) => void / boolean", required: false, description: "Submit the group payload or disable editing." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
