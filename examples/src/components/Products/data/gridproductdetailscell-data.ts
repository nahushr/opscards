import type { GridProductDetailsCellProps, ProductImageGalleryLabels } from "@simplishelf/opscards";

const cellImageGalleryLabels: ProductImageGalleryLabels = {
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


import { fetchProducts } from "../../../mockservices";

/** Fetches sample GridProductDetailsCell props from mockProductService (serverProducts1000.json). */
function getSampleGridProductDetailsProps(): GridProductDetailsCellProps {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const firstVariant = product.variants[0];
  const images = Object.entries(firstVariant.images).map(([key, url], idx) => ({
    url,
    name: `${key.charAt(0).toUpperCase() + key.slice(1)} View ${idx + 1}`,
  }));

  return {
    data: {
      productId: product.productId,
      title: product.title,
      brand: product.brand,
      sku: firstVariant.sku,
      category: product.categoryFullPath,
      sizeLabel: firstVariant.sizeLabel,
      colorLabel: firstVariant.colorLabel,
      color: firstVariant.color,
      images,
      chips: [
        ...(product.requiresShipping ? [{ text: "Requires shipping", color: "#15803d" }] : []),
        ...(product.isFragile ? [{ text: "Fragile", color: "#b7791f" }] : []),
        ...(product.isHazardous ? [{ text: "Hazardous", color: "#c2410c" }] : []),
        ...(product.isAlcohol ? [{ text: "Alcohol", color: "#7e22ce" }] : []),
      ],
    },
    imageGalleryLabels: cellImageGalleryLabels,
    price: `$${(firstVariant.currentPrice ?? firstVariant.price).toFixed(2)}`,
    compareAtPrice: firstVariant.discount ? `$${firstVariant.price.toFixed(2)}` : undefined,
    discountLabel: firstVariant.discount ? `${firstVariant.discount}% OFF` : undefined,
    availabilityLabel: `In stock · ${firstVariant.availableQuantity} units`,
    availabilityTone: "success",
  };
}

export const sampleGridProductDetailsProps: GridProductDetailsCellProps = getSampleGridProductDetailsProps();

export const gridProductDetailsCellTestId = "grid-product-details-cell";

export const gridProductDetailsCellProps: GridProductDetailsCellProps = {
  ...sampleGridProductDetailsProps,
  testId: gridProductDetailsCellTestId,
};
