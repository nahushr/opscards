import type { ComponentDoc } from "../../../types";

export const productVariantGridDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-variant-grid-details",
  name: "ProductVariantGridDetails",
  description: "Variant detail rows extending OpsBaseComponentProps with product specifications, pricing, availability, and scrollable location inventory.",
  tags: ["Variant Table", "Dimensions", "Pricing Matrix"],
  props: [
    { name: "productItemLabels / locationLabels", type: "GridProductItemCellLabels / ProductStockLocationListLabels", required: true, description: "Labels for variant specification rows and inventory locations." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional gallery/modal copy for variant thumbnails." },
    { name: "variants / productId / product", type: "ProductVariantGridInfo[] / number / ProductData", required: false, description: "Flat variants array (preferred) or legacy product wrapper." },
    { name: "pickupLocationId", type: "number", required: false, description: "Location ID used to show location-specific availability." },
    { name: "showZeroWhenUnmapped / bleedLeft / quantityVisible / quantityEditable", type: "boolean", required: false, description: "Display, alignment, and stock editing options." },
    { name: "columnVisibilityModel", type: "Record<string, boolean>", required: false, description: "Column visibility overrides." },
    { name: "variantModalType", type: '"picker" | "tabs" | "auto"', required: false, default: '"picker"', description: "Modal style when clicking variant thumbnails." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional custom pills rendered above the variant rows." },
    { name: "getQuantity / onQuantityChange", type: "callbacks", required: false, description: "Controlled stock quantity getter and change handler." },
    { name: "formatDate / getConditionColor / getConditionLabel", type: "callbacks", required: false, description: "Date and condition formatting overrides." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-variant-grid-details"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, CatalogVariantCore, OpsChipSpec, OpsGalleryImageSource, OpsStockLocationEntry

export interface ProductVariantGridDetailsProps extends OpsBaseComponentProps {
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  productId?: number;
  product?: ProductData;
  variants?: ProductVariantGridInfo[];
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  bleedLeft?: boolean;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  variantModalType?: "tabs" | "picker" | "auto";
  chips?: readonly OpsChipSpec[];
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string;
}

export interface ProductVariantGridInfo extends Partial<CatalogVariantCore> {
  productVariantId?: number;
  productId?: number;
  images?: OpsGalleryImageSource;
  pickupLocations?: OpsStockLocationEntry[];
}`,
  },
};
