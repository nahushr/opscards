import type { ComponentDoc } from "../../../types";

export const packageCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-card",
  name: "PackageCard",
  description: "Packaging container card specifying box dimensions, tare weight, unit capacity, pickup locations, address, and inventory totals.",
  tags: ["Packages", "Boxes", "Inventory", "Fulfillment"],
  props: [
    { name: "data", type: "PackageCardData", required: false, description: "Direct package specification, dimensions, stock locations, and imagery." },
    { name: "mapping", type: "PackageMappingItem", required: false, description: "Alternative shipment mapping item shape." },
    { name: "labels", type: "Partial<PackageCardLabels>", required: false, description: "Optional captions and template overrides (built-in English defaults used when omitted)." },
    { name: "stockLocationLabels", type: "ProductStockLocationListLabels", required: false, description: "Optional labels for the embedded pickup location stock list (defaults built in)." },
    { name: "onClick", type: "(data: PackageCardData) => void", required: false, description: "Triggered when clicking or pressing Enter on the card." },
    { name: "inventoryChipColor / stockLocationMaxHeight / showInventoryTitle", type: "string / number / boolean", required: false, description: "Embedded inventory list appearance overrides." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, default: 'testId: "package-card"', description: "Hides outer white background card frame (`disabledBgCard`), and passes standard OpsCardProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "PackageCardProps",
    description: "Package container record with location stock allocation and optional localized labels.",
    typescriptInterface: `export type PackageCardProps = OpsCardProps<PackageCardData> & {
  labels?: Partial<PackageCardLabels>;
  stockLocationLabels?: ProductStockLocationListLabels;
  inventoryChipColor?: string;
  stockLocationMaxHeight?: number;
};`,
    fields: [
      { name: "data", type: "PackageCardData", required: true, description: "Container specs, price, weight limit, and pickup location stock counts." },
      { name: "labels / stockLocationLabels", type: "object", required: true, description: "Caller-supplied copy for card and stock chips." },
    ],
  },
};
