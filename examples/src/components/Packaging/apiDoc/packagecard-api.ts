import type { ComponentDoc } from "../../../types";

export const packageCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-card",
  name: "PackageCard",
  description: "Packaging container card specifying box dimensions, tare weight, unit capacity, pickup locations, address, and inventory totals.",
  tags: ["Packages", "Boxes", "Inventory", "Fulfillment"],
  props: [
    { name: "data", type: "PackageCardData", required: false, description: "Direct package specification, dimensions, stock locations, and imagery." },
    { name: "mapping", type: "PackageMappingItem", required: false, description: "Alternative shipment mapping item shape." },
    { name: "labels", type: "PackageCardLabels", required: true, description: "All visible and accessible captions and templates for the package card." },
    { name: "stockLocationLabels", type: "ProductStockLocationListLabels", required: true, description: "Labels for the embedded pickup location stock list." },
    { name: "onClick", type: "(data: PackageCardData) => void", required: false, description: "Triggered when clicking or pressing Enter on the card." },
    { name: "inventoryChipColor / stockLocationMaxHeight / showInventoryTitle", type: "string / number / boolean", required: false, description: "Embedded inventory list appearance overrides." },
  ],
  dataSchema: {
    name: "PackageCardProps",
    description: "Package container record with location stock allocation and localized labels.",
    typescriptInterface: `export type PackageCardProps = OpsCardProps<PackageCardData> & {
  labels: PackageCardLabels;
  stockLocationLabels: ProductStockLocationListLabels;
  inventoryChipColor?: string;
  stockLocationMaxHeight?: number;
};`,
    fields: [
      { name: "data", type: "PackageCardData", required: true, description: "Container specs, price, weight limit, and pickup location stock counts." },
      { name: "labels / stockLocationLabels", type: "object", required: true, description: "Caller-supplied copy for card and stock chips." },
    ],
  },
};
