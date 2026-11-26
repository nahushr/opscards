import type { ComponentDoc } from "../../../types";

export const gridOrderCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-order-cell",
  name: "GridOrderCell",
  description: "Order summary card merging order identification, storefront channel details, and customer contact identity with avatar.",
  tags: ["Order", "Storefront", "Customer", "Channel", "Avatar", "Grid Cells"],
  props: [
    { name: "data", type: "GridOrderCellData", required: true, description: "Order number, storefront channel, storefront website, and customer contact details." },
    { name: "card", type: "boolean", required: false, default: "false", description: "Wraps the cell in an OpsCard surface when true." },
    { name: "showChips / showAvatar / avatarSize", type: "boolean / number", required: false, description: "Header chip visibility and customer avatar size." },
    { name: "labels", type: "GridOrderCellLabels", required: false, description: "Optional caption and locale overrides." },
  ],
  dataSchema: {
    name: "GridOrderCellProps",
    description: "Compact storefront order summary cell payload.",
    typescriptInterface: `export interface GridOrderCellProps {
  data: GridOrderCellData;
  card?: boolean;
  showChips?: boolean;
  showAvatar?: boolean;
  avatarSize?: number;
  labels?: GridOrderCellLabels;
}`,
    fields: [
      { name: "data.orderNumber / storefrontName / customerName", type: "string", required: true, description: "Order reference, sales channel, and customer identity." },
    ],
  },
};
