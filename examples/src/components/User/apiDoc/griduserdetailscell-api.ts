import type { ComponentDoc } from "../../../types";

export const gridUserDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-user-details-cell",
  name: "GridUserDetailsCell",
  description: "User contact and address card or column cell with avatar, linked contact details, and interactive address chips.",
  tags: ["User", "Contact", "Avatar", "Addresses", "Card", "Grid Cells"],
  props: [
    { name: "user / addresses", type: "GridUserDetailsCellData / unknown", required: false, description: "User profile details and address object/list." },
    { name: "card", type: "boolean", required: false, default: "false", description: "When true, renders inside an elevated OpsCards card surface." },
    { name: "addressLabels", type: "GridChipAddressLabels", required: false, description: "Address trigger, accessibility, and popover labels." },
    { name: "showAvatar / showPhone / showAddress", type: "boolean", required: false, default: "true", description: "Controls visibility of avatar, phone number, and address chips." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root class name, inline style, and test ID." },
  ],
};
