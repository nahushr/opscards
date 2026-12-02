import type { ComponentDoc } from "../../../types";

export const productStockLocationListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-inventory-by-location",
  name: "ProductStockLocationList",
  description: "Scrollable, cardless pickup-location list with product counts and optional package counts in a unified dual chip and built-in default labels.",
  tags: ["Fulfillment", "Locations", "Inventory", "Stock"],
  props: [
    { name: "locations", type: "readonly ProductStockLocation[]", required: true, description: "Array of location rows with product quantity and optional packageQuantity." },
    { name: "labels", type: "Partial<ProductStockLocationListLabels>", required: false, description: "Optional overrides for visible/accessible captions, pluralization units, and summary templates." },
    { name: "maxHeight", type: "number | string", required: false, default: "240", description: "Scroll container height cap." },
    { name: "showQuantity", type: "boolean", required: false, default: "true", description: "Controls visibility of stock chips." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` (`data-testid` and `data-test-id`)." },
  ],
  dataSchema: {
    name: "ProductStockLocationListProps",
    description: "Array of warehouse balances plus optional caller-owned accessibility label overrides.",
    typescriptInterface: `export interface ProductStockLocationListProps extends OpsBaseComponentProps {
  locations: readonly ProductStockLocation[];
  labels?: Partial<ProductStockLocationListLabels>;
  maxHeight?: number | string;
  showQuantity?: boolean;
}`,
    fields: [
      { name: "locations[].name / quantity / packageQuantity", type: "string / number / number", required: false, description: "Location title and product/package balances." },
      { name: "labels", type: "Partial<ProductStockLocationListLabels>", required: false, description: "Localized list header, empty message, and count aria templates." },
    ],
  },
};
