import type { ComponentDoc } from "../../../types";

export const packageAccordionListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-accordion-list",
  name: "PackageAccordionList",
  description: "Expandable shipment package tiles showing carton type, box count, price, units, dimensions, weight limit, packed weight, product images, variants, SKUs, and quantities.",
  tags: ["Packages", "Shipments", "Contents", "Accordion"],
  props: [
    { name: "packages / items", type: "readonly PackageAccordionListData[]", required: false, description: "Package allocations to display. Each allocation includes package metadata, costs, weights, box quantity, and the packed product lines." },
    { name: "productsLookup", type: "readonly product records[]", required: false, description: "Shipment products used to resolve product names, variants, colors, images, SKUs, dimensions, and unit weights from each package's product details." },
    { name: "currency / locale", type: "string", required: false, description: "Currency code and number locale used for package cost formatting." },
    { name: "labels", type: "Partial<PackageAccordionListLabels>", required: false, description: "Package facts, product headings, singular and plural units, and empty-state copy." },
    { name: "defaultExpanded / accordionMode", type: "boolean | number | string | array / boolean", required: false, description: "Choose which package tiles start expanded and whether opening one tile closes the others." },
    { name: "onToggle", type: "(package, index, isOpen) => void", required: false, description: "Receives the package data and expansion state whenever a tile is opened or closed." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Outer surface, layout class, inline styles, and stable test selector." },
  ],
  dataSchema: {
    name: "PackageAccordionListProps and shipment package records",
    description: "Five sample shipment packages are included with carton dimensions, limits, packed weights, cost, and product allocations. The product lookup supplies images, variant/color labels, SKU, and unit weight for the matching product rows.",
    typescriptInterface: `export interface PackageAccordionListProps {
  packages?: readonly PackageAccordionListData[];
  items?: readonly PackageAccordionListData[];
  productsLookup?: readonly unknown[];
  currency?: string;
  locale?: string;
  labels?: Partial<PackageAccordionListLabels>;
  defaultExpanded?: boolean | number | string | readonly (number | string)[];
  accordionMode?: boolean;
  disabledBgCard?: boolean;
  onToggle?: (item: PackageAccordionListData, index: number, isOpen: boolean) => void;
}
export type PackageAccordionListData = {
  packageId?: string | number;
  packageInfo?: { packageName?: string; packageType?: string; length?: number; breadth?: number; height?: number; maxWeight?: number; pricePerUnit?: number };
  quantityUsed?: number;
  totalCost?: number;
  totalWeightKgs?: number;
  totalUnits?: number;
  productDetails?: readonly { productId?: string | number; productVariantId?: string | number; quantity: number }[];
};
export interface PackageAccordionListLabels {
  dimensions: string; weightLimit: string; packedWeight: string; packaging: string;
  productHeader: string; variantHeader: string; quantityHeader: string;
  boxSingular: string; boxPlural: string; unitSingular: string; unitPlural: string;
  dimensionUnit: string; weightUnit: string; emptyState: string; defaultVariant: string;
  productIdTemplate: string; packageContentsUnavailable: string;
}`,
    fields: [
      { name: "packages[]", type: "PackageAccordionListData", required: false, description: "One carton allocation with identity, type, quantity, total units/cost/weight, dimension facts, and productDetails[] allocations." },
      { name: "packages[].packageInfo", type: "package specification", required: false, description: "Package name and type, price per package, length/breadth/height, and maximum packed weight." },
      { name: "packages[].productDetails[]", type: "product allocation", required: false, description: "Product and variant IDs with the quantity packed into this carton." },
      { name: "productsLookup[]", type: "shipment product record", required: false, description: "Related product/variant display details, thumbnail, color, SKU, and unit weight." },
    ],
  },
};
