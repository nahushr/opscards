import type { ComponentDoc } from "../../../types";

export const packageAccordionListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-accordion-list",
  name: "PackageAccordionList",
  description: "Expandable package allocations with package measurements, carton costs, packed product variants, and location independent test selectors.",
  tags: ["Packaging", "Cartons", "Accordion", "Inventory"],
  props: [
    { name: "packages / items", type: "readonly PackageAccordionItem[]", required: false, description: "Package allocation records. `items` is an alias used only when `packages` is absent." },
    { name: "productsLookup", type: "readonly ProductLookup[]", required: false, description: "Optional products and variants used to resolve ID-only product lines." },
    { name: "currency / locale", type: "string / string", required: false, default: '"USD" / "en-US"', description: "Currency code and BCP 47 number-format locale." },
    { name: "labels", type: "Partial<PackageAccordionLabels>", required: false, description: "Overrides each heading, table column, unit, empty state, and product identifier template." },
    { name: "defaultExpanded", type: "boolean | number | string | readonly (number | string)[]", required: false, description: "Opens all items, one package index or ID, or a list of indexes and IDs on first render." },
    { name: "accordionMode", type: "boolean", required: false, default: "false", description: "When true, opening one package closes the others." },
    { name: "onToggle", type: "(item, index, isOpen) => void", required: false, description: "Receives the selected package record, zero-based array index, and new open state." },
    { name: "className / style / disabledBgCard / testId", type: "string / CSSProperties / boolean / string", required: false, description: "Root layout, frame, and test ID prefix. The prefix is applied to package headings, metrics, product rows, and nested gallery controls." },
  ],
  dataSchema: {
    name: "PackageAccordionListProps and allocation payload",
    description: "The data tab contains the complete component props object. Each package, package detail, product line, image, label, callback, layout option, and root test ID is expanded below. Descendant selectors are generated from `testId` and the package index or product key.",
    typescriptInterface: `export interface PackageAccordionListProps {
  packages?: readonly PackageAccordionItem[];
  items?: readonly PackageAccordionItem[];
  productsLookup?: readonly ProductLookup[];
  currency?: string;
  locale?: string;
  labels?: Partial<PackageAccordionLabels>;
  defaultExpanded?: boolean | number | string | readonly (number | string)[];
  accordionMode?: boolean;
  className?: string;
  style?: { [cssProperty: string]: string | number | boolean | undefined };
  disabledBgCard?: boolean;
  testId?: string;
  onToggle?: (item: PackageAccordionItem, index: number, isOpen: boolean) => void;
}

export interface PackageAccordionItem {
  id?: string | number;
  packageId?: string | number;
  packageName?: string;
  name?: string;
  packageType?: string;
  type?: string;
  packageInfo?: PackageAccordionBoxInfo;
  images?: ProductGalleryImageSource;
  quantityUsed?: number;
  boxCount?: number;
  quantity?: number;
  totalCost?: number;
  packagingCost?: number;
  pricePerUnit?: number;
  cost?: number;
  totalWeightKgs?: number;
  packedWeight?: number | string;
  weightLimit?: number | string;
  dimensions?: string;
  totalUnits?: number;
  productDetails?: readonly { productId?: string | number; productVariantId?: string | number; quantity: number }[];
  products?: readonly (PackageAccordionProductItem | PackageAccordionCompactProductItem)[];
  [additionalField: string]: unknown;
}

export interface PackageAccordionBoxInfo {
  packageId?: string | number;
  packageName?: string;
  name?: string;
  packageType?: string;
  type?: string;
  length?: number | string;
  breadth?: number | string;
  width?: number | string;
  height?: number | string;
  maxWeight?: number | string;
  pricePerUnit?: number;
  cost?: number;
  images?: ProductGalleryImageSource;
  sku?: string;
  barcode?: string;
}

export interface PackageAccordionProductItem {
  productId?: string | number;
  productVariantId?: string | number;
  productTitle?: string;
  productName?: string;
  title?: string;
  name?: string;
  variantTitle?: string;
  variantLabel?: string;
  variant?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  packagingType?: string;
  packageType?: string;
  packagingLabel?: string;
  sku?: string;
  upc?: string;
  length?: number | string;
  breadth?: number | string;
  width?: number | string;
  height?: number | string;
  weightKgs?: number | string;
  weight?: number | string;
  images?: ProductGalleryImageSource;
  imageUrl?: string;
  mainImageUrl?: string;
  quantity?: number;
  allocatedQuantity?: number;
  price?: number;
  unitPrice?: number;
  product?: { productId?: string | number; title?: string; name?: string };
  variantDetails?: { productVariantId?: string | number; sizeLabel?: string; title?: string; colorLabel?: string };
}

export interface PackageAccordionCompactProductItem {
  productId?: string | number;
  productVariantId?: string | number;
  quantity?: number;
  allocatedQuantity?: number;
  product?: { productId?: string | number; title?: string; name?: string };
  variant?: { productVariantId?: string | number; sizeLabel?: string; title?: string; colorLabel?: string };
}

export interface ProductLookup {
  productId?: string | number;
  productVariantId?: string | number;
  title?: string;
  name?: string;
  sku?: string;
  product?: { productId?: string | number; productVariantId?: string | number; title?: string; name?: string };
  variant?: { productVariantId?: string | number; sizeLabel?: string; title?: string; colorLabel?: string };
}

export interface ProductGalleryImage {
  src?: string;
  url?: string;
  alt?: string;
  label?: string;
  name?: string;
  key?: string;
}
export type ProductGalleryImageSource = Readonly<Record<string, string>> | readonly (string | ProductGalleryImage)[];

export interface PackageAccordionLabels {
  dimensions: string; weightLimit: string; packedWeight: string; packaging: string;
  productHeader: string; variantHeader: string; quantityHeader: string;
  boxSingular: string; boxPlural: string; unitSingular: string; unitPlural: string;
  dimensionUnit: string; weightUnit: string; emptyState: string; defaultVariant: string;
  productIdTemplate: string; packageContentsUnavailable: string;
}`,
    fields: [
      { name: "packages[]", type: "PackageAccordionItem[]", required: true, description: "Array root. Each entry contains package identity, physical measurements, cost and weight totals, product allocations, optional image sources, and an optional nested packageInfo object." },
      { name: "packages[].packageInfo", type: "PackageAccordionBoxInfo", required: false, description: "Nested package ID/name/type, length/breadth-or-width/height/maxWeight, price, images, SKU, and barcode." },
      { name: "packages[].productDetails[]", type: "{ productId?: string | number; productVariantId?: string | number; quantity: number }", required: false, description: "Variant allocation IDs and quantity for each product row." },
      { name: "packages[].products[]", type: "PackageAccordionProductItem[]", required: false, description: "Product and variant identifiers, names, labels, dimensions, weight, color, packaging, image sources, price, and allocated quantity." },
      { name: "packages[].products[].product / variantDetails", type: "ProductIdentity / VariantIdentity", required: false, description: "Nested product ID and title, then variant ID, title, size label, and color label; all IDs are strings or numbers and labels are strings." },
      { name: "labels", type: "PackageAccordionLabels", required: false, description: "All 18 string leaves: dimensions, weightLimit, packedWeight, packaging, productHeader, variantHeader, quantityHeader, boxSingular, boxPlural, unitSingular, unitPlural, dimensionUnit, weightUnit, emptyState, defaultVariant, productIdTemplate, and packageContentsUnavailable." },
      { name: "testId", type: "string", required: false, description: "Root selector prefix for every package title, metric label/value, product line, quantity, and nested gallery." },
    ],
  },
};
