import type { ComponentDoc } from "../../../types";

export const gridProductDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-product-details-cell",
  name: "GridProductDetailsCell",
  description: "Single-product summary cell with a gallery, brand, title, variant, pricing, discount, and availability; strictly renders one product per cell.",
  tags: ["Products", "Catalog", "Variants", "Images", "Grid Cells"],
  props: [
    { name: "data", type: "GridProductDetailsData", required: true, description: "Single product identity object (title, brand, variant labels/color, SKU, images)." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "All gallery fallback, image, modal, and accessibility copy." },
    { name: "labels", type: "GridProductDetailsCellLabels", required: false, description: "Caller-owned fallback title/initial, SKU template, and accessible price/discount copy." },
    { name: "price / compareAtPrice", type: "ReactNode / ReactNode", required: false, description: "Formatted current and optional compare-at price." },
    { name: "discountLabel / discountColor", type: "string / string", required: false, description: "Optional discount chip label and hex color." },
    { name: "availabilityLabel / availabilityTone", type: "string / 'success' | 'warning' | 'error' | 'neutral'", required: false, description: "Stock status badge below price." },
    { name: "action", type: "ReactNode", required: false, description: "Optional action element aligned beside pricing." },
    { name: "imageSize / density", type: "number / 'regular' | 'compact'", required: false, description: "Thumbnail size and layout density." },
    { name: "showImage / showTitle / showCategories / showBrand", type: "boolean", required: false, default: "true", description: "Toggle individual summary fields." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Fires console telemetry when clicking product gallery thumbnails or summary elements." },
  ],
  dataSchema: {
    name: "GridProductDetailsCellProps",
    description: "Typed single-product cell contract (arrays are intentionally disallowed).",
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
  variantLabel?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
}

export interface GridProductDetailsCellProps {
  data: GridProductDetailsData;
  imageGalleryLabels: ProductImageGalleryLabels;
  labels?: GridProductDetailsCellLabels;
  price?: ReactNode;
  compareAtPrice?: ReactNode;
  discountLabel?: string | null;
  availabilityLabel?: string | null;
  action?: ReactNode;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "data", type: "GridProductDetailsData", required: true, description: "Single product metadata object rendered inside the cell." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Localized gallery & modal strings." },
    ],
  },
};
