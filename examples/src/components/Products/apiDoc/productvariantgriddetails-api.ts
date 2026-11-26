import type { ComponentDoc } from "../../../types";

export const productVariantGridDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-variant-grid-details",
  name: "ProductVariantGridDetails",
  description: "Variant detail rows with product specifications, pricing, availability, and scrollable inventory-by-location totals for locations, products, and packages.",
  tags: ["Variant Table", "Dimensions", "Pricing Matrix"],
  props: [
    { name: "productItemLabels", type: "GridProductItemCellLabels", required: true, description: "Visible variant row labels, fallback values, units, quantity and discount templates, and locale formatting." },
    { name: "locationLabels", type: "ProductStockLocationListLabels", required: true, description: "Inventory list nouns, summaries, empty state, heading, and accessibility templates." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Variant gallery fallback, image, modal, and accessible copy." },
    { name: "product", type: "ProductData", required: false, description: "Product wrapper containing product and variant identifiers." },
    { name: "variants", type: "ProductVariantGridInfo[]", required: false, description: "Variant rows with inventory, pricing, dates, and specifications." },
    { name: "pickupLocationId", type: "number", required: false, description: "Location ID used to show location-specific availability." },
    { name: "showZeroWhenUnmapped / bleedLeft / quantityVisible / quantityEditable", type: "boolean", required: false, description: "Display, alignment, and stock editing options." },
    { name: "columnVisibilityModel", type: "Record<string, boolean>", required: false, description: "Column visibility overrides." },
    { name: "getQuantity / onQuantityChange", type: "callbacks", required: false, description: "Controlled stock quantity getter and change handler." },
    { name: "formatDate / getConditionColor / getConditionLabel", type: "callbacks", required: false, description: "Date and condition formatting overrides." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives variant expansion, stock edits, and gallery click events." },
  ],
  dataSchema: {
    name: "ProductVariantGridDetailsProps",
    description: "Typed variant data plus required caller-owned labels for every visible caption, fallback, unit, condition name, and accessible inventory term.",
    typescriptInterface: `export interface ProductVariantGridDetailsProps {
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  product?: ProductData;
  variants?: ProductVariantGridInfo[];
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  bleedLeft?: boolean;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  variantModalType?: "tabs" | "picker" | "auto";
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "variants[].sku / sizeLabel / colorLabel / price / discount", type: "string / number", required: false, description: "Variant identifiers, labels, and pricing fields." },
      { name: "variants[].length / breadth / height / weightKgs", type: "number", required: false, description: "Physical dimensions and weight." },
      { name: "variants[].pickupLocations", type: "GridProductItemLocation[]", required: false, description: "Location-level stock balances." },
    ],
  },
};
