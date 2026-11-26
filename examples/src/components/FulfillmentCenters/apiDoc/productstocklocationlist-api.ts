import type { ComponentDoc } from "../../../types";

export const productStockLocationListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-inventory-by-location",
  name: "ProductStockLocationList",
  description: "Scrollable, cardless pickup-location list with product counts and optional package counts in a unified dual chip.",
  tags: ["Fulfillment", "Locations", "Inventory", "Stock"],
  props: [
    { name: "locations", type: "readonly ProductStockLocation[]", required: true, description: "Array of location rows with product quantity and optional packageQuantity." },
    { name: "labels", type: "ProductStockLocationListLabels", required: true, description: "All visible and accessible captions, pluralization units, and summary templates." },
    { name: "maxHeight", type: "number | string", required: false, default: "240", description: "Scroll container height cap." },
    { name: "showQuantity", type: "boolean", required: false, default: "true", description: "Controls visibility of stock chips." },
    { name: "testId", type: "string", required: false, description: "Optional root test ID." },
  ],
  dataSchema: {
    name: "ProductStockLocationListProps",
    description: "Array of warehouse balances plus required caller-owned accessibility labels.",
    typescriptInterface: `export interface ProductStockLocationListProps {
  locations: readonly ProductStockLocation[];
  labels: ProductStockLocationListLabels;
  maxHeight?: number | string;
  showQuantity?: boolean;
  testId?: string;
}`,
    fields: [
      { name: "locations[].name / quantity / packageQuantity", type: "string / number / number", required: false, description: "Location title and product/package balances." },
      { name: "labels", type: "ProductStockLocationListLabels", required: true, description: "Localized list header, empty message, and count aria templates." },
    ],
  },
};
