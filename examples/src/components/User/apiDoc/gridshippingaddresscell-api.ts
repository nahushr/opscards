import type { ComponentDoc } from "../../../types";

export const gridShippingAddressCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-shipping-address-cell",
  name: "GridShippingAddressCell",
  description: "Reusable international shipping address component for grid cells and standalone cards with recipient avatar, email, phone, and street lines.",
  tags: ["Address", "Shipping", "Contact", "Card", "Grid Cells"],
  props: [
    { name: "data / value", type: "GridShippingAddressData | unknown", required: false, description: "Address object, list, or preformatted address string." },
    { name: "card", type: "boolean", required: false, default: "false", description: "When true, renders inside an elevated OpsCards card surface." },
    { name: "addressLabel / labels", type: "string / GridShippingAddressCellLabels", required: false, description: "Optional card header title and field labels." },
    { name: "showContactInfo / showEmptyContactFields", type: "boolean", required: false, default: "true / false", description: "Controls recipient contact row visibility." },
    { name: "className / testId", type: "string", required: false, description: "Root CSS class name and test ID (`data-testid` / `data-test-id`)." },
  ],
};
