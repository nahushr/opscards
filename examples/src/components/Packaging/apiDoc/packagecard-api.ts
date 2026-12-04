import type { ComponentDoc } from "../../../types";

export const packageCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-card",
  name: "PackageCard",
  description: "Package specification and inventory card with per-location quantities, address lines, pricing, dimensions, and nested gallery and inventory controls.",
  tags: ["Packaging", "Inventory", "Fulfillment", "Card"],
  props: [
    { name: "data", type: "PackageCardData", required: true, description: "Required in the direct-data branch; omit when `mapping` is supplied." },
    { name: "mapping", type: "PackageMappingItem", required: true, description: "Required in the mapping branch; omit when `data` is supplied. Derives card data from package ID, allocated quantity, and nested package details." },
    { name: "labels", type: "Partial<PackageCardLabels>", required: false, description: "Card captions and root aria template. Nested gallery labels are `ProductImageGalleryLabels` strings and image-type string map." },
    { name: "stockLocationLabels", type: "ProductStockLocationListLabels", required: false, description: "All location, product, package, empty-state, summary, and aria-label text for the embedded stock list." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the location-scoped Products and Packages modal opened from package location chips." },
    { name: "onClick / onHover", type: "(data: PackageCardData) => void", required: false, description: "Card interaction callbacks. The clickable card also supports Enter and Space." },
    { name: "showInventoryTitle / inventoryChipColor / stockLocationMaxHeight", type: "boolean / string / number", required: false, description: "Controls embedded inventory heading, count-chip CSS color, and maximum list height in pixels." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Card frame, CSS class, inline layout, and root selector prefix. The prefix is applied to title, metric labels/values, image gallery, address, and nested location list." },
  ],
  dataSchema: {
    name: "PackageCardProps and package record",
    description: "The data tab contains the full `PackageCardProps` object. The direct data branch and the optional mapping branch are fully expanded, including nested images, dimensions, addresses, stock locations, labels, and IDs.",
    typescriptInterface: `export type PackageCardProps = {
  data: PackageCardData;
  mapping?: never;
  labels?: Partial<PackageCardLabels>;
  stockLocationLabels?: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  onClick?: (data: PackageCardData) => void;
  onHover?: (data: PackageCardData) => void;
  showInventoryTitle?: boolean;
  inventoryChipColor?: string;
  stockLocationMaxHeight?: number;
  disabledBgCard?: boolean;
  className?: string;
  style?: { [cssProperty: string]: string | number | boolean | undefined };
  testId?: string;
} | {
  mapping: PackageMappingItem;
  data?: never;
  labels?: Partial<PackageCardLabels>;
  stockLocationLabels?: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  showInventoryTitle?: boolean;
  inventoryChipColor?: string;
  stockLocationMaxHeight?: number;
  disabledBgCard?: boolean;
  className?: string;
  style?: { [cssProperty: string]: string | number | boolean | undefined };
  testId?: string;
};

export interface PackageCardData {
  locale?: string; timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code";
  id?: string; name: string; code?: string; quantity?: number;
  dimensions?: { length: number; width: number; height: number; unit?: string };
  weight?: number; weightUnit?: string; capacity?: number; capacityUnit?: string;
  price?: number; currency?: string; amountInMinorUnits?: boolean; minorUnits?: number;
  featured?: boolean; notes?: string; images?: readonly ProductImage[];
  locations?: readonly ProductStockLocation[];
  locationName?: string; address?: string | PackageLocationAddress;
  streetAddress?: string; streetAddress2?: string; streetAddress3?: string;
  city?: string; state?: string; postalCode?: string; country?: string;
  totalProducts?: number; totalPackages?: number;
}

export interface ProductImage { src: string; alt?: string; }
export interface PackageLocationAddress {
  id?: string | number; type?: string; nickname?: string; primary?: boolean;
  streetAddress?: string; streetAddress2?: string; streetAddress3?: string;
  city?: string; state?: string; postalCode?: string; country?: string;
}
export interface ProductStockLocation { id?: string | number; name: string; quantity?: number | null; packageQuantity?: number | null; }
export interface PackageMappingItem {
  packageId: number; quantity: number;
  packageDetails?: {
    packageName?: string; packageType?: string; length?: number; breadth?: number; height?: number;
    dimensionUnit?: string; maxWeight?: number; weightUnit?: string; pricePerUnit?: number;
    currency?: string; standardCapacity?: number; capacityUnit?: string; notes?: string;
    locations?: readonly ProductStockLocation[];
  };
}

export interface PackageCardLabels {
  imageGalleryLabels: ProductImageGalleryLabels;
  rootAriaLabelTemplate: string; clickableInstruction: string;
  packageNameTemplate: string; packageIdTemplate: string; packageTypeAndIdTemplate: string;
  priceUnitLabel: string; quantityLabel: string; unitsLabel: string; weightLabel: string;
  capacityLabel: string; locationInventoryLabel: string; stockLocationsInventoryLabel: string;
}
export interface ProductStockLocationListLabels {
  title: string; locationSingular: string; locationPlural: string;
  productSingular: string; productPlural: string; packageSingular: string; packagePlural: string;
  productsLabel: string; packagesLabel: string; unavailableProductSummary: string;
  incompletePackageSummary: string; unknownCount: string; emptyText: string;
  summarySeparator: string; inventoryAriaLabel: string;
  dualCountAtLocationAriaLabel: string; productCountAtLocationAriaLabel: string;
  unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string;
}
export interface ProductImageGalleryLabels {
  galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string;
  noImagesMessage: string; imageUnavailableTemplate: string; productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string; closeGalleryAriaTemplate: string; previousImageAriaLabel: string;
  nextImageAriaLabel: string; thumbnailsAriaLabel: string; chooseImageAriaLabel: string;
  showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string;
  imageCollectionCountTemplate: string; openGalleryLabel: string; openImageAriaTemplate: string;
  viewFullGalleryLabel: string; additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>; keyboardNavigationHint?: string;
  variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string;
  modalTabsAriaLabel: string; photoTemplate: string; fallbackTabLabel: string;
  fallbackTabInitial: string; closeModalLabel: string; variantInspectorTitle: string;
  variantInspectorSubtitleTemplate: string; emptyVariantsMessage: string;
  unprovidedAttributeLabel: string; singleUnitPackageLabel: string; packageQuantityTemplate: string;
  colorSelectorLabel: string; sizeSelectorLabel: string; packagingSelectorLabel: string;
  selectPlaceholder: string; noSearchResultsTemplate: string; optionCountTemplate: string;
  availableLabel: string; noMatchLabel: string; packageUnitBadgeTemplate: string;
  packageSearchTemplate: string; colorSearchTemplate: string; sizeSearchTemplate: string;
  skuSearchPlaceholder: string; clearSkuSearchAriaLabel: string; noPhotographyTemplate: string;
}
export type ProductGalleryImageSource = Readonly<Record<string, string>> | readonly (string | { src?: string; url?: string; alt?: string; label?: string; name?: string; key?: string })[];`,
    fields: [
      { name: "data", type: "PackageCardData", required: true, description: "Object root: region formatting, ID/name/code, quantity, price, dimensions, weight/capacity, images, location/address details, and inventory totals." },
      { name: "data.dimensions", type: "{ length: number; width: number; height: number; unit?: string }", required: false, description: "Three numeric measurements and optional unit string." },
      { name: "data.images[]", type: "ProductImage[]", required: false, description: "Each image has required `src: string` and optional `alt: string`." },
      { name: "data.locations[]", type: "ProductStockLocation[]", required: false, description: "Each location has optional string/number ID, required name, and nullable numeric product/package counts." },
      { name: "data.address", type: "string | PackageLocationAddress", required: false, description: "Either a single address string or an object of optional ID/type/nickname/primary, street lines, city/state/postal code, and country." },
      { name: "labels", type: "PackageCardLabels", required: false, description: "Twelve text leaves plus full nested gallery labels: accessible templates, package captions, fallback text, modal controls, image type labels, and variant search copy." },
      { name: "stockLocationLabels", type: "ProductStockLocationListLabels", required: false, description: "Eighteen string leaves covering title, singular/plural counts, summary, empty state, and accessible count templates." },
      { name: "testId", type: "string", required: false, description: "Root selector prefix for every visible package title, metric label/value, gallery, location count, and address line." },
    ],
  },
};
