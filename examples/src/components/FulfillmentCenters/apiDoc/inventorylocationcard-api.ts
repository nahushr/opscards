import type { ComponentDoc } from "../../../types";

export const inventoryLocationCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "inventory-location-card",
  name: "InventoryLocationCard",
  description: "Warehouse stock card with horizontal or vertical composition, inventory thresholds, defaultable status copy, valuations, and logistics throughput metrics.",
  tags: ["Inventory", "Warehouse", "Reorder Thresholds", "Throughput"],
  props: [
    { name: "data", type: "InventoryLocationCardData", required: true, description: "Facility identity, product & package stock thresholds, restock dates, valuations, and throughput counts." },
    { name: "labels", type: "Partial<InventoryLocationCardLabels>", required: false, description: "Optional overrides for status labels, metric titles, and accessibility templates (English defaults built in)." },
    { name: "layout", type: '"horizontal" | "vertical"', required: false, default: '"vertical"', description: "Horizontal places facility identity beside its stock cards." },
    { name: "onClick / onHover", type: "(data: InventoryLocationCardData) => void", required: false, description: "Card interaction callbacks." },
    { name: "disabledBgCard", type: "boolean", required: false, default: "false", description: "Hides the outer white background card frame." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "InventoryLocationCardProps",
    description: "Typed warehouse stock metrics, capacity limits, and optional display label overrides.",
    typescriptInterface: `export type InventoryLocationCardProps = OpsCardProps<InventoryLocationCardData> & {
  labels?: Partial<InventoryLocationCardLabels>;
  layout?: "horizontal" | "vertical";
  testId?: string;
};`,
    fields: [
      { name: "data.onHand / reorderPoint / maxStockLevel / inventoryValue", type: "number", required: false, description: "Product stock levels, alert thresholds, and valuation." },
      { name: "data.packageOnHand / ordersPendingPickup / ordersInTransit", type: "number", required: false, description: "Package balances and fulfillment throughput metrics." },
    ],
  },
};
