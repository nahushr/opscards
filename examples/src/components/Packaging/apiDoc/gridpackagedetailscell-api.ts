import type { ComponentDoc } from "../../../types";

export const gridPackageDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-package-details-cell",
  name: "GridPackageDetailsCell",
  description: "Compact package summary cell with a nested image gallery, type chip, dimensions, price, weight, and capacity.",
  tags: ["Packaging", "Grid Cells", "Dimensions", "Images"],
  props: [
    { name: "title / images / imageVariants", type: "string | null / ProductGalleryImageSource / readonly ProductGalleryVariantSource[]", required: false, description: "Package title, image source object/list, and optional variant tabs with their own image sets." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, description: "Complete gallery, modal, accessibility, image-type, and variant-picker copy." },
    { name: "type / typeChip / typeColor / typeTone / typeVariant / typeDot", type: "string | null / ReactNode / string / GridChipTone / GridChipVariant / boolean", required: false, description: "Built-in type-chip text or custom React node, optional style tokens, and deprecated `typeDot` compatibility flag." },
    { name: "dimensions", type: "GridPackageDimensions | string | null", required: false, description: "Preformatted dimension string or an object with length, width-or-breadth, height, and unit leaves." },
    { name: "price / currency / locale / amountInMinorUnits / minorUnits", type: "number | null / string / string / boolean / number", required: false, description: "Price formatting inputs. Minor-unit amounts are divided by 10 to `minorUnits` decimal places." },
    { name: "weight / weightUnit / capacity / capacityUnit", type: "number | null / string / number | null / string", required: false, description: "Maximum weight and product capacity with optional units." },
    { name: "labels", type: "GridPackageDetailsCellLabels", required: false, description: "Optional price, total weight, capacity, capacity-unit, max-weight, and price-per-unit captions." },
    { name: "imageSize / fallbackLabel / fallbackTitle / emptyText", type: "number / string / string / string", required: false, description: "Nested gallery size, image fallback, modal title fallback, and empty content." },
    { name: "showImage / showTitle / showType / showDimensions / showMetricCards", type: "boolean", required: false, description: "Controls cell regions and whether weight, price, and capacity render as metric cards instead of inline values." },
    { name: "dimensionUnit / dimensionLabel", type: "string", required: false, description: "Fallback measurement unit and optional caption prefix." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout and selector prefix. The prefix is applied to title, chip, dimensions, metric labels/values, and gallery controls." },
  ],
  dataSchema: {
    name: "GridPackageDetailsCellProps and nested image data",
    description: "The data tab contains the complete component props object, including CSS layout, root selector, gallery configuration, and all package values. Nested image and variant values are listed down to string, number, boolean, and null leaves.",
    typescriptInterface: `export interface GridPackageDetailsCellProps {
  title?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  imageGalleryLabels?: ProductImageGalleryLabels;
  type?: string | null;
  typeChip?: ReactNode;
  typeColor?: string;
  typeTone?: GridChipTone;
  typeVariant?: GridChipVariant;
  typeDot?: boolean;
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
  showMetricCards?: boolean;
  emptyText?: string;
  fallbackTitle?: string;
  className?: string;
  style?: { [cssProperty: string]: string | number | boolean | undefined };
  testId?: string;
}
export interface GridPackageDimensions {
  length?: string | number | null;
  width?: string | number | null;
  breadth?: string | number | null;
  height?: string | number | null;
  unit?: string;
}
export interface GridPackageDetailsCellLabels {
  price?: string; totalWeight?: string; capacity?: string;
  capacityUnit?: string; maxWeight?: string; pricePerUnit?: string;
}
export interface ProductGalleryImage {
  src?: string; url?: string; alt?: string; label?: string; name?: string; key?: string;
}
export type ProductGalleryImageSource = Readonly<Record<string, string>> | readonly (string | ProductGalleryImage)[];
export interface ProductGalleryVariantSource {
  id: string | number; label: string;
  sku?: string; upc?: string; sizeLabel?: string; colorLabel?: string; color?: string;
  packageType?: string; packageQuantity?: number; packageUnit?: string;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  previewUrl?: string; image?: string; images?: ProductGalleryImageSource;
  fallbackLabel?: string;
  pickupLocations?: readonly { pickupLocationId?: number; id?: string | number; locationName?: string; name?: string; quantity?: number; availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string }[];
  [additionalVariantField: string]: JsonValue | undefined;
}
export interface ProductImageGalleryLabels {
  galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string;
  noImagesMessage: string; imageUnavailableTemplate: string; productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string; closeGalleryAriaTemplate: string; previousImageAriaLabel: string;
  nextImageAriaLabel: string; thumbnailsAriaLabel: string; chooseImageAriaLabel: string;
  showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string;
  imageCollectionCountTemplate: string; openGalleryLabel: string; openImageAriaTemplate: string;
  viewFullGalleryLabel: string; additionalImageTemplate: string; imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string; variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string;
  modalTabsAriaLabel: string; photoTemplate: string; fallbackTabLabel: string; fallbackTabInitial: string; closeModalLabel: string;
  variantInspectorTitle: string; variantInspectorSubtitleTemplate: string; emptyVariantsMessage: string;
  unprovidedAttributeLabel: string; singleUnitPackageLabel: string; packageQuantityTemplate: string;
  colorSelectorLabel: string; sizeSelectorLabel: string; packagingSelectorLabel: string; selectPlaceholder: string;
  noSearchResultsTemplate: string; optionCountTemplate: string; availableLabel: string; noMatchLabel: string;
  packageUnitBadgeTemplate: string; packageSearchTemplate: string; colorSearchTemplate: string; sizeSearchTemplate: string;
  skuSearchPlaceholder: string; clearSkuSearchAriaLabel: string; noPhotographyTemplate: string;
}
export type GridChipTone = "primary" | "info" | "success" | "warning" | "error" | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate" | "blue" | "green" | "amber" | "rose";
export type GridChipVariant = "soft" | "outlined" | "solid";
export type JsonValue = string | number | boolean | null | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Readonly<Record<string, unknown>>; key?: string | null; }`,
    fields: [
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Either a readonly image map whose values are URLs or a readonly array of URL strings and image objects." },
      { name: "imageVariants[]", type: "ProductGalleryVariantSource[]", required: false, description: "Each variant has required string-or-number ID and string label, image sources, variant labels, dimensions, pickup-location stock entries, and JSON-compatible catalog fields." },
      { name: "dimensions", type: "GridPackageDimensions | string | null", required: false, description: "Object leaves are length, width, breadth, height (string, number, or null) and unit (string)." },
      { name: "labels", type: "GridPackageDetailsCellLabels", required: false, description: "Six optional string leaves: price, totalWeight, capacity, capacityUnit, maxWeight, pricePerUnit." },
      { name: "showMetricCards", type: "boolean", required: false, description: "When true, shows maximum weight, unit price, and capacity in three bordered metric cards." },
      { name: "testId", type: "string", required: false, description: "Root selector prefix for the title, package type, dimension value, each metric caption/value, and nested image gallery." },
    ],
  },
};
