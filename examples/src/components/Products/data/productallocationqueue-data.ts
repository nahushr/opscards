import type { ProductAllocationQueueItem, ProductAllocationQueueLabels, ProductImageGalleryLabels } from "@simplishelf/opscards";

const queueImageGalleryLabels: ProductImageGalleryLabels = {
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


import { fetchProducts } from "../../../services";

export const queueGalleryLabelsExport: ProductImageGalleryLabels = queueImageGalleryLabels;

/** Fetches product allocation queue items from mockProductService (serverProducts1000.json). */
export function getSampleProductAllocationQueue(): ProductAllocationQueueItem[] {
  return fetchProducts({ start: 0, end: 24 }).map((product, index) => {
    const variant = product.variants[0];
    const quantity = 2 + (index % 6);
    const placedQuantity = index % 3 === 0 ? quantity : index % 4 === 0 ? 1 : 0;
    return {
      id: `alloc-${product.productId}`,
      product: {
        productId: product.productId,
        title: product.title,
        brand: product.brand,
        sku: variant?.sku ?? product.sku,
        sizeLabel: variant?.sizeLabel ?? "Standard",
        colorLabel: variant?.colorLabel ?? "Default",
        color: variant?.color ?? "#374151",
        images: product.images,
      },
      quantity,
      placedQuantity,
      packageCount: placedQuantity > 0 ? Math.max(1, Math.ceil(placedQuantity / 2)) : 0,
    };
  });
}

export const sampleProductAllocationQueue: ProductAllocationQueueItem[] = getSampleProductAllocationQueue();

export const sampleProductAllocationQueueLabels: ProductAllocationQueueLabels = {
  queueAriaLabel: "Product allocation queue",
  title: "Products",
  searchPlaceholder: "Search by product or SKU",
  searchAriaLabel: "Search by product or SKU",
  loadingAriaLabel: "Loading products",
  loadingText: "Loading products…",
  updatingResults: "Updating results…",
  noServerResults: "No products returned.",
  noSearchMatches: "No products match your search.",
  noProducts: "No products to allocate.",
  placedStatus: "Placed",
  partialStatus: "Partial",
  needsReviewStatus: "Needs review",
  packageSingular: "package",
  packagePlural: "packages",
  singlePackageTemplate: " · {count} {package}",
  multiplePackagesTemplate: " across {count} {package}",
  placementTemplate: "{placed} / {quantity} placed{packageSummary} · {status}",
  resultsTemplate: "{count} results",
  matchingTemplate: "{count} matching of {total} products",
  productsTemplate: "{count} products",
};

