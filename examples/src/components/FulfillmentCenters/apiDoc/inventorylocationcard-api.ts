import type { ComponentDoc } from "../../../types";

export const inventoryLocationCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "inventory-location-card",
  name: "InventoryLocationCard",
  description: "Warehouse stock card with caller-controlled horizontal or vertical composition, inventory thresholds, status copy, valuations, and logistics throughput metrics.",
  tags: ["Inventory", "Warehouse", "Reorder Thresholds", "Throughput"],
  props: [
    { name: "data", type: "InventoryLocationCardData", required: true, description: "Facility identity, product & package stock thresholds, restock dates, valuations, and throughput counts." },
    { name: "labels", type: "InventoryLocationCardLabels", required: true, description: "Caller-owned localized status labels, metric titles, and accessibility templates." },
    { name: "layout", type: '"horizontal" | "vertical"', required: false, default: '"vertical"', description: "Horizontal places facility identity beside its stock cards." },
    { name: "onClick / onHover", type: "(data: InventoryLocationCardData) => void", required: false, description: "Card interaction callbacks." },
    { name: "testId", type: "string", required: false, description: "Optional root test ID." },
  ],
  dataSchema: {
    name: "InventoryLocationCardProps",
    description: "Typed warehouse stock metrics, capacity limits, and required display labels.",
    typescriptInterface: `export type InventoryLocationCardProps = OpsCardProps<InventoryLocationCardData> & {
  labels: InventoryLocationCardLabels;
  layout?: "horizontal" | "vertical";
  testId?: string;
};`,
    fields: [
      { name: "data.onHand / reorderPoint / maxStockLevel / inventoryValue", type: "number", required: false, description: "Product stock levels, alert thresholds, and valuation." },
      { name: "data.packageOnHand / ordersPendingPickup / ordersInTransit", type: "number", required: false, description: "Package balances and fulfillment throughput metrics." },
    ],
  },
};
