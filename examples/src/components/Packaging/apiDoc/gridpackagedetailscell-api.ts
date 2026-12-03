import type { ComponentDoc } from "../../../types";

export const gridPackageDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-package-details-cell",
  name: "GridPackageDetailsCell",
  description: "Compact package summary with a shared clickable image gallery, type chip, dimensions, price, total weight, and product capacity metrics.",
  tags: ["Packages", "Grid Cells", "Dimensions", "Images"],
  props: [
    { name: "title", type: "string | null", required: false, description: "Package name shown beside its image." },
    { name: "images / imageVariants", type: "ProductGalleryImageSource / readonly ProductGalleryVariantSource[]", required: false, description: "Gallery images opening the shared OpsCards photo modal." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, description: "Optional gallery/modal localization copy (`DEFAULT_IMAGE_GALLERY_LABELS` used when omitted)." },
    { name: "type / typeChip / typeColor / typeTone / typeVariant", type: "string | null / ReactNode / string / GridChipTone / GridChipVariant", required: false, description: "Package type badge text, custom chip override, hex color, tone, and variant." },
    { name: "dimensions / dimensionUnit / dimensionLabel", type: "GridPackageDimensions | string | null / string / string", required: false, description: "Package measurements and unit labels." },
    { name: "price / currency / locale / amountInMinorUnits / minorUnits", type: "number | null / string / string / boolean / number", required: false, description: "Formatted unit or package cost." },
    { name: "weight / weightUnit / capacity / capacityUnit", type: "number | null / string / number | null / string", required: false, description: "Maximum weight and unit capacity metrics." },
    { name: "labels", type: "GridPackageDetailsCellLabels", required: false, description: "Optional metric captions (`DEFAULT_GRID_PACKAGE_DETAILS_LABELS` used when omitted)." },
    { name: "imageSize / showImage / showTitle / showType / showDimensions", type: "number / boolean", required: false, description: "Thumbnail size and section visibility flags." },
    { name: "fallbackLabel / fallbackTitle / emptyText", type: "string", required: false, description: "Empty-state and fallback text when fields are missing." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "grid-package-details-cell"', description: "Root layout class, inline style override, and `data-testid`/`data-test-id` prefix." },
  ],
  dataSchema: {
    name: "GridPackageDetailsCellProps",
    description: "Typed package identity, measurements, metrics, and optional captions down to primitive types.",
    typescriptInterface: `export interface GridPackageDimensions {
  length?: string | number | null;
  width?: string | number | null;
  breadth?: string | number | null;
  height?: string | number | null;
  unit?: string;
}

export interface GridPackageDetailsCellLabels {
  price?: string;
  totalWeight?: string;
  capacity?: string;
  capacityUnit?: string;
  maxWeight?: string;
  pricePerUnit?: string;
}

export interface GridPackageDetailsCellProps {
  title?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  imageGalleryLabels?: ProductImageGalleryLabels;
  type?: string | null;
  typeChip?: ReactNode;
  typeColor?: string;
  typeTone?: GridChipTone;
  typeVariant?: GridChipVariant;
  dimensions?: GridPackageDimensions | string | null;
  dimensionUnit?: string;
  dimensionLabel?: string;
  labels?: GridPackageDetailsCellLabels;
  price?: number | null;
  currency?: string;
  locale?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  weight?: number | null;
  weightUnit?: string;
  capacity?: number | null;
  capacityUnit?: string;
  imageSize?: number;
  fallbackLabel?: string;
  showImage?: boolean;
  showTitle?: boolean;
  showType?: boolean;
  showDimensions?: boolean;
  emptyText?: string;
  fallbackTitle?: string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "title / type / dimensions", type: "string / GridPackageDimensions | string", required: false, description: "Core package summary fields." },
      { name: "price / weight / capacity", type: "number | null", required: false, description: "Numeric cost and physical capacity metrics." },
      { name: "style / testId", type: "CSSProperties / string", required: false, description: "Inline root style override and test ID prefix for all labels and values." },
    ],
  },
};
