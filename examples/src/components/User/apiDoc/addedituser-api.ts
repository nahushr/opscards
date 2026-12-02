import type { ComponentDoc } from "../../../types";

export const addEditUserApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-user",
  name: "AddEditUser",
  description: "Create or edit identity records with OpsCards cards and PolyForm sections for profile, address, groups, permissions, and security notes.",
  tags: ["Users", "Identity", "PolyForm", "Access Control"],
  props: [
    { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditUserValues>', required: false, description: "Select create or edit mode and optionally preload the user record." },
    { name: "groupOptions / permissionOptions", type: "string[] / { value: string; label: string }[]", required: false, description: "Replace the default group and permission options with application data." },
    { name: "testData", type: "Partial<AddEditUserValues>", required: false, description: "Payload used by Fill test data." },
    { name: "onSubmit / disabled", type: "(values) => void / boolean", required: false, description: "Submit validated values or disable editing." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
