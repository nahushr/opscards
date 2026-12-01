import type { GridProductItemCellLabels, ProductImageGalleryLabels, ProductStockLocationListLabels, ProductVariantGridDetailsProps, ProductVariantGridInfo } from "@simplishelf/opscards";

const variantGridImageGalleryLabels: ProductImageGalleryLabels = {
  galleryTitle: "Product photos",
  variantInspectorTitle: "Product variant inspector",
  variantInspectorSubtitleTemplate: "Variant and package photo inspector · {count} combinations",
  emptyVariantsMessage: "No variants are available.",
  unprovidedAttributeLabel: "Not specified",
  singleUnitPackageLabel: "Single unit",
  packageQuantityTemplate: "{quantity}-Pack",
  colorSelectorLabel: "Color",
  sizeSelectorLabel: "Size",
  packagingSelectorLabel: "Packaging",
  selectPlaceholder: "Select an option",
  noSearchResultsTemplate: "No matches for ‘{query}’",
  optionCountTemplate: "{count} options",
  availableLabel: "Available",
  noMatchLabel: "No match",
  packageUnitBadgeTemplate: "{count} units",
  packageSearchTemplate: "Search {count} package types…",
  colorSearchTemplate: "Search {count} colors…",
  sizeSearchTemplate: "Search {count} sizes…",
  skuSearchPlaceholder: "Jump to SKU or UPC…",
  clearSkuSearchAriaLabel: "Clear SKU search",
  noPhotographyTemplate: "No photos provided for variant {variantLabel}.",
  productFallbackLabel: "Product",
  modalTabsAriaLabel: "Product image variants",
  photoTemplate: "Photo {index}",
  fallbackTabLabel: "Default",
  fallbackTabInitial: "D",
  closeModalLabel: "Close image modal",
  productFallbackInitial: "P",
  noImagesMessage: "No variant images provided",
  imageUnavailableTemplate: "{productLabel} image unavailable",
  productImagesAriaTemplate: "{productLabel} product images",
  openGalleryAriaTemplate: "Open {productLabel} image gallery",
  closeGalleryAriaTemplate: "Close {productLabel} image gallery",
  previousImageAriaLabel: "Previous product image",
  nextImageAriaLabel: "Next product image",
  thumbnailsAriaLabel: "Product image thumbnails",
  chooseImageAriaLabel: "Choose product image",
  showImageAriaTemplate: "Show {imageLabel} image",
  imageAltTemplate: "{productLabel} {imageLabel}",
  imageCountTemplate: "Image {current} of {total}",
  imageCollectionCountTemplate: "{count} images",
  openGalleryLabel: "Open gallery",
  openImageAriaTemplate: "Open {imageLabel} image in gallery",
  viewFullGalleryLabel: "View full gallery",
  additionalImageTemplate: "Additional {index}",
  imageTypeLabels: {
    main: "Main", top: "Top", bottom: "Bottom", front: "Front", back: "Back",
    right: "Right", left: "Left", details: "Details", defect: "Defect",
    additional1: "Additional 1", additional2: "Additional 2", additional3: "Additional 3",
  },
  keyboardNavigationHint: "Use ← → to browse",
  variantGalleryTitleTemplate: "Photos for {variantLabel}",
  variantPhotoPickerLabel: "Photos by variant",
};


const variantGridItemLabels: GridProductItemCellLabels = {
  emptyValue: "—",
  defaultCurrency: "USD",
  dateLocale: "en-US",
  variantTemplate: "Variant {index}",
  skuTemplate: "SKU: {sku}",
  skuLabel: "SKU",
  upcLabel: "UPC",
  dimensionsTemplate: "{length} × {breadth} × {height} {unit}",
  dimensionsUnit: "cm",
  weightTemplate: "{weight} {unit}",
  weightUnit: "kg",
  hsCodeLabel: "HS code",
  hazardousLabel: "Hazardous",
  alcoholLabel: "Alcohol",
  modifiedLabel: "Modified",
  standardConditionLabel: "Standard",
  pricingTitle: "Pricing",
  discountPercentTemplate: "{percent}% off",
  discountAmountTemplate: "{amount} off",
  availabilityTitle: "Availability",
  availableLabel: "Available:",
  expiryLabel: "Expiry:",
  stockTitle: "Stock",
  notStockedPlaceholder: "Not stocked",
  unitSingular: "unit",
  unitPlural: "units",
  quantityTemplate: "{quantity} {unit}",
  locationNameTemplate: "Location {locationId}",
  imageFallbackInitial: "V",
  conditionLabels: {
    NEW: "New",
    NEW_WITH_TAGS: "New with tags",
    LIKE_NEW: "Like new",
    USED_WITH_DEFECTS: "Used with defects",
  },
};


const variantGridStockLocationLabels: ProductStockLocationListLabels = {
  title: "Inventory",
  locationSingular: "location",
  locationPlural: "locations",
  productSingular: "product",
  productPlural: "products",
  packageSingular: "package",
  packagePlural: "packages",
  productsLabel: "Products",
  packagesLabel: "Packages",
  unavailableProductSummary: "Product count unavailable",
  incompletePackageSummary: "Package count incomplete",
  unknownCount: "—",
  emptyText: "No locations assigned",
  summarySeparator: " · ",
  inventoryAriaLabel: "Inventory",
  dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
  productCountAtLocationAriaLabel: "{count} products at {location}",
  unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
  packageCountAtLocationAriaLabel: "{count} packages at {location}",
};


import { fetchProducts } from "../../../services";

/** Fetches sample variants with gallery & pickup locations from mockProductService (serverProducts1000.json). */
export function getSampleProductVariantGridData() {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const gridVariants = product.variants.map((variant) => ({
    id: String(variant.productVariantId),
    label: `${variant.sizeLabel} · ${variant.colorLabel}`,
    fallbackLabel: variant.colorLabel.charAt(0).toUpperCase(),
    images: Object.values(variant.images).map((src, idx) => ({
      src,
      alt: `${variant.colorLabel} ${variant.sizeLabel} view ${idx + 1}`,
    })),
  }));
  const firstLocationId = product.variants[0]?.pickupLocations[0]?.pickupLocationId ?? 100;
  return {
    productId: product.productId,
    pickupLocationId: firstLocationId,
    gridVariants,
    variants: product.variants,
  };
}

const sampleVariantGridData = getSampleProductVariantGridData();
export const sampleGridProductVariants = sampleVariantGridData.gridVariants;

export const sampleProductVariantGridProps: ProductVariantGridDetailsProps = {
  productItemLabels: variantGridItemLabels,
  locationLabels: variantGridStockLocationLabels,
  imageGalleryLabels: variantGridImageGalleryLabels,
  product: { productId: sampleVariantGridData.productId },
  variants: sampleVariantGridData.variants as unknown as ProductVariantGridInfo[],
  pickupLocationId: sampleVariantGridData.pickupLocationId,
  showZeroWhenUnmapped: true,
  bleedLeft: false,
  quantityVisible: true,
  quantityEditable: true,
  columnVisibilityModel: {},
};


export const sampleGridProductItemLabels = variantGridItemLabels;
