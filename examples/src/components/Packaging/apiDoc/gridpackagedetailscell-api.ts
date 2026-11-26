import type { ComponentDoc } from "../../../types";

export const gridPackageDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-package-details-cell",
  name: "GridPackageDetailsCell",
  description: "Compact package summary with a shared clickable image gallery, type chip, dimensions, price, total weight, and product capacity metrics.",
  tags: ["Packages", "Grid Cells", "Dimensions", "Images"],
  props: [
    { name: "title", type: "string | null", required: false, description: "Package name shown beside its image." },
    { name: "images / imageVariants", type: "ProductGalleryImageSource / ProductGalleryVariantSource[]", required: false, description: "Gallery images opening the shared OpsCards photo modal." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Required gallery/modal localization copy." },
    { name: "type / typeColor / typeVariant", type: "string / string / GridChipVariant", required: false, description: "Package type badge text, hex color, and chip surface style." },
    { name: "dimensions / dimensionUnit / dimensionLabel", type: "GridPackageDimensions | string / string / string", required: false, description: "Package measurements and unit labels." },
    { name: "price / currency / locale", type: "number / string / string", required: false, description: "Formatted unit or package cost." },
    { name: "weight / weightUnit / capacity / capacityUnit", type: "number / string / number / string", required: false, description: "Maximum weight and unit capacity metrics." },
    { name: "labels", type: "GridPackageDetailsCellLabels", required: false, description: "Caller-supplied metric captions." },
  ],
  dataSchema: {
    name: "GridPackageDetailsCellProps",
    description: "Typed package identity, measurements, metrics, and caller-owned captions.",
    typescriptInterface: `export interface GridPackageDetailsCellProps {
  title?: string | null;
  images?: ProductGalleryImageSource;
  imageGalleryLabels: ProductImageGalleryLabels;
  type?: string | null;
  dimensions?: GridPackageDimensions | string | null;
  labels?: GridPackageDetailsCellLabels;
  price?: number | null;
  currency?: string;
  weight?: number | null;
  capacity?: number | null;
}`,
    fields: [
      { name: "title / type / dimensions", type: "string / object", required: false, description: "Core package summary fields." },
      { name: "price / weight / capacity", type: "number", required: false, description: "Numeric cost and physical capacity metrics." },
    ],
  },
};
