import type { ComponentDoc } from "../../../types";

export const gridProductDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-product-details-cell",
  name: "GridProductDetailsCell",
  description: "Single-product summary cell with a gallery, brand, title, variant, pricing, discount, and availability; strictly renders one product per cell.",
  tags: ["Products", "Catalog", "Variants", "Images", "Grid Cells"],
  props: [
    { name: "data", type: "GridProductDetailsData", required: true, description: "Single product identity object (title, brand, variant labels/color, packaging, SKU, images)." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, description: "All gallery fallback, image, modal, and accessibility copy." },
    { name: "labels", type: "GridProductDetailsCellLabels", required: false, description: "Caller-owned fallback title/initial, SKU template, and accessible price/discount copy." },
    { name: "chips", type: "readonly GridProductDetailsChip[]", required: false, description: "Caller-controlled rounded chips with label and color/tone/variant." },
    { name: "price / compareAtPrice", type: "ReactNode / ReactNode", required: false, description: "Formatted current and optional compare-at price." },
    { name: "discountLabel / discountColor", type: "string / string", required: false, description: "Optional discount chip label and hex color." },
    { name: "availabilityLabel / availabilityTone", type: "string / 'success' | 'warning' | 'error' | 'neutral'", required: false, description: "Stock status badge below price." },
    { name: "action", type: "ReactNode", required: false, description: "Optional action element aligned beside pricing." },
    { name: "imageSize / density", type: "number / 'regular' | 'compact'", required: false, description: "Thumbnail size and layout density." },
    { name: "categoryColor / brandColor", type: "string / string", required: false, description: "Hex/CSS colors for category chips and brand label." },
    { name: "showImage / imageInteractive / showTitle / showCategories / showBrand / showVariant / showSku / multilineTitle", type: "boolean", required: false, default: "true (multilineTitle: false)", description: "Toggle individual summary fields and title wrapping." },
    { name: "reserveVariantSpace", type: "boolean", required: false, default: "false", description: "Reserve vertical space for the variant row when no variant attributes are present." },
    { name: "onItemClick / onImageClick / onChipClick", type: "callbacks", required: false, description: "Click handlers for the cell, gallery image, and custom chips." },
    { name: "style", type: "CSSProperties", required: false, description: "Optional inline style overrides for the root cell container." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to gallery, brand, title, variant/size/color/packaging, sku, price, availability, and chips." },
  ],
  dataSchema: {
    typescriptInterface: `export interface GridProductDetailsData {
  productId?: number;
  title?: string | null;
  brand?: string | null;
  sku?: string | null;
  category?: string | null;
  categories?: readonly string[];
  sizeLabel?: string | null;
  colorLabel?: string | null;
  color?: string | null;
  packagingLabel?: string | null;
  packageType?: string | null;
  variantLabel?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
}

export interface GridProductDetailsChip {
  label: string;
  color?: string;
  tone?: GridChipTone;
  variant?: "soft" | "outlined" | "solid";
}

export interface GridProductDetailsCellProps {
  data: GridProductDetailsData;
  imageGalleryLabels?: ProductImageGalleryLabels;
  labels?: GridProductDetailsCellLabels;
  chips?: readonly GridProductDetailsChip[];
  onItemClick?: (data: GridProductDetailsData) => void;
  onImageClick?: (image: { key: string; label: string; url: string; index: number }, data: GridProductDetailsData) => void;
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
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];

export interface ProductGalleryVariantSource {
  id: string | number;
  label: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  sku?: string;
  upc?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  condition?: string;
  availableStock?: number;
  pickupLocations?: any[];
  weightKgs?: number;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  model?: string;
  countryOfManufacture?: string;
  certificate?: string;
  previewUrl?: string;
  image?: string;
  images?: ProductGalleryImageSource;
  fallbackLabel?: string;
  [key: string]: any;
}

export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string;
  productFallbackLabel: string;
  productFallbackInitial: string;
  noImagesMessage: string;
  imageUnavailableTemplate: string;
  productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string;
  previousImageAriaLabel: string;
  nextImageAriaLabel: string;
  thumbnailsAriaLabel: string;
  chooseImageAriaLabel: string;
  showImageAriaTemplate: string;
  imageAltTemplate: string;
  imageCountTemplate: string;
  imageCollectionCountTemplate: string;
  openGalleryLabel: string;
  openImageAriaTemplate: string;
  viewFullGalleryLabel: string;
  additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string;
  variantGalleryTitleTemplate?: string;
  variantPhotoPickerLabel?: string;
}

export interface GridProductDetailsCellLabels {
  productFallbackTitle?: string;
  productFallbackInitial?: string;
  /** Supports {sku}. When omitted, the SKU value is shown without a prefix. */
  skuTemplate?: string;
  priceAriaLabel?: string;
  /** Supports {discountLabel}. */
  discountAriaLabelTemplate?: string;
}`,
  },
};
