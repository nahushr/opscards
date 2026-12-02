import type { ComponentDoc } from "../../../types";

export const productPackageAllocationListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-package-allocation-list",
  name: "ProductPackageAllocationList",
  description: "Responsive allocated-box cards with pickup location, package dimensions, total weight, unit totals, and independently scrollable product lines.",
  tags: ["Packaging", "Allocation", "Fulfillment", "Cartons"],
  props: [
    { name: "packages", type: "readonly ProductPackageAllocationBox[]", required: true, description: "Allocated box records with pickup location, dimensions, weight, and products." },
    { name: "labels", type: "Partial<ProductPackageAllocationLabels>", required: false, description: "Optional labels and pluralization overrides (built-in English defaults used when omitted)." },
    { name: "summary", type: "string", required: false, description: "Optional header summary caption." },
    { name: "productListMaxHeight", type: "number | string", required: false, default: "224", description: "Max height of each carton's scrollable contents list." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-package-allocation-list"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductPackageAllocationListProps",
    description: "JSON-compatible allocated box array and localized label configuration.",
    typescriptInterface: `export interface ProductPackageAllocationBox {
  id: string | number;
  boxNumber: string | number;
  packageName: string;
  locationName?: string;
  dimensions?: string;
  totalWeightKgs?: number;
  totalUnits?: number;
  products: readonly ProductPackageAllocationProduct[];
}`,
    fields: [
      { name: "packages[]", type: "ProductPackageAllocationBox[]", required: true, description: "Box allocation entries with nested SKU lists." },
      { name: "labels", type: "ProductPackageAllocationLabels", required: true, description: "Localized UI strings and templates." },
    ],
  },
};
