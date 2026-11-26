import type { ComponentDoc } from "../../../types";

export const gridPurchaseOrderCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-purchase-order-cell",
  name: "GridPurchaseOrderCell",
  description: "Purchase-order summary card with vendor identity, status and priority, expected delivery, total, and balance due.",
  tags: ["Purchase Orders", "Vendor", "Financials", "Delivery", "Card", "Grid Cells"],
  props: [
    { name: "data", type: "GridPurchaseOrderCellData", required: true, description: "Purchase-order identity, vendor number, workflow status, expected delivery, total, and pending amount." },
    { name: "card", type: "boolean", required: false, default: "false", description: "Wraps the cell in an OpsCard surface when true." },
    { name: "labels", type: "GridPurchaseOrderCellLabels", required: false, description: "Optional caption and locale overrides." },
  ],
  dataSchema: {
    name: "GridPurchaseOrderCellProps",
    description: "Compact purchase order summary payload.",
    typescriptInterface: `export interface GridPurchaseOrderCellProps {
  data: GridPurchaseOrderCellData;
  card?: boolean;
  labels?: GridPurchaseOrderCellLabels;
}`,
    fields: [
      { name: "data.purchaseOrderNumber / vendor / status / grandTotal", type: "string / number", required: true, description: "PO identifier, vendor, workflow status, and total." },
    ],
  },
};
