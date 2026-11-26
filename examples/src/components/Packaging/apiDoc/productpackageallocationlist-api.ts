import type { ComponentDoc } from "../../../types";

export const productPackageAllocationListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-package-allocation-list",
  name: "ProductPackageAllocationList",
  description: "Responsive allocated-box cards with pickup location, package dimensions, total weight, unit totals, and independently scrollable product lines.",
  tags: ["Packaging", "Allocation", "Fulfillment", "Cartons"],
  props: [
    { name: "packages", type: "readonly ProductPackageAllocationBox[]", required: true, description: "Allocated box records with pickup location, dimensions, weight, and products." },
    { name: "labels", type: "ProductPackageAllocationLabels", required: true, description: "Required labels and pluralization templates for boxes, products, units, and weights." },
    { name: "summary", type: "string", required: false, description: "Optional header summary caption." },
    { name: "productListMaxHeight", type: "number | string", required: false, default: "224", description: "Max height of each carton's scrollable contents list." },
    { name: "testId", type: "string", required: false, description: "Root data-testid attribute." },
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
