import type { ComponentDoc } from "../../../types";

export const gridProductDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-product-details-cell",
  name: "GridProductDetailsCell",
  description: "Single-product summary cell extending OpsBaseComponentProps using CatalogItemSummary for thumbnail gallery, brand, title, variant/packaging, pricing, availability, and custom pills.",
  tags: ["Products", "Catalog", "Variants", "Images", "Grid Cells"],
  props: [
    { name: "data", type: "CatalogItemSummary (GridProductDetailsData)", required: true, description: "Single product identity object (title, brand, variant labels/color, packaging, SKU, images)." },
    { name: "imageGalleryLabels / labels", type: "ProductImageGalleryLabels / GridProductDetailsCellLabels", required: false, description: "Gallery/modal copy and SKU/price accessibility templates." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Caller-controlled rounded chips ({ text, color }) rendered in array order (also supported on data.chips)." },
    { name: "price / compareAtPrice / discountLabel / discountColor", type: "ReactNode / ReactNode / string / string", required: false, description: "Current price, compare-at price, and optional discount pill." },
    { name: "availabilityLabel / availabilityTone", type: "string / 'success' | 'warning' | 'error' | 'neutral'", required: false, description: "Stock status badge below price." },
    { name: "action / imageSize / density", type: "ReactNode / number / 'regular' | 'compact'", required: false, description: "Optional action slot, thumbnail size, and layout density." },
    { name: "categoryColor / brandColor", type: "string / string", required: false, description: "Hex/CSS colors for category chips and brand label." },
    { name: "showImage / imageInteractive / showTitle / showCategories / showBrand / showVariant / showSku / multilineTitle / reserveVariantSpace", type: "boolean", required: false, description: "Field visibility, title clamping, and layout options." },
    { name: "onItemClick / onImageClick / onChipClick", type: "callbacks", required: false, description: "Click handlers for the cell, gallery image (OpsImageClickPayload), and custom chips." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "grid-product-details-cell"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, CatalogItemSummary, OpsChipSpec, OpsImageClickPayload

export type GridProductDetailsData = CatalogItemSummary;
export type GridProductDetailsChip = OpsChipSpec;

export interface GridProductDetailsCellProps extends OpsBaseComponentProps {
  data: GridProductDetailsData;
  imageGalleryLabels?: ProductImageGalleryLabels;
  labels?: GridProductDetailsCellLabels;
  chips?: readonly GridProductDetailsChip[];
  onItemClick?: (data: GridProductDetailsData) => void;
  onImageClick?: (image: OpsImageClickPayload, data: GridProductDetailsData) => void;
  onChipClick?: (chip: GridProductDetailsChip, data: GridProductDetailsData) => void;
  imageSize?: number;
  price?: ReactNode;
  compareAtPrice?: ReactNode;
  discountLabel?: string | null;
  discountColor?: string;
  availabilityLabel?: string | null;
  availabilityTone?: "success" | "warning" | "error" | "neutral";
  action?: ReactNode;
  density?: "regular" | "compact";
  categoryColor?: string;
  brandColor?: string;
  showImage?: boolean;
  imageInteractive?: boolean;
  showTitle?: boolean;
  showCategories?: boolean;
  showBrand?: boolean;
  showVariant?: boolean;
  reserveVariantSpace?: boolean;
  showSku?: boolean;
  multilineTitle?: boolean;
}`,
  },
};
