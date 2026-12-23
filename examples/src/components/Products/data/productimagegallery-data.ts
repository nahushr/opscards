import type { ProductGalleryVariantSource, ProductImageGalleryLabels, ProductImageGalleryProps } from "@simplishelf/opscards";

export const sampleProductImageGalleryLabels: ProductImageGalleryLabels = {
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

/** Fetches sample gallery images & variants from mockProductService (serverProducts1000.json). */
function getSampleGalleryData() {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const imageVariants: ProductGalleryVariantSource[] = product.variants.map((variant) => {
    const images = Object.entries(variant.images ?? {})
      .filter(([, url]) => typeof url === "string" && Boolean(url.trim()))
      .map(([key, url]) => ({
        src: url,
        alt: [variant.colorLabel, variant.sizeLabel, key].filter(Boolean).join(" · "),
      }));
    return {
      id: String(variant.productVariantId),
      productId: product.productId,
      sku: variant.sku,
      upc: variant.upc,
      sizeLabel: variant.sizeLabel,
      colorLabel: variant.colorLabel,
      color: variant.color,
      colorHex: variant.color,
      label: [variant.sizeLabel, variant.colorLabel].filter(Boolean).join(" · "),
      previewUrl: variant.images?.main,
      images,
    };
  });
  return { images: imageVariants[0]?.images ?? [], imageVariants };
}

const sampleGallery = getSampleGalleryData();
export const sampleGalleryImages = sampleGallery.images;
export const sampleGalleryImageVariants: ProductGalleryVariantSource[] = sampleGallery.imageVariants;

export const productImageGalleryProps: ProductImageGalleryProps = {
  imageVariants: sampleGalleryImageVariants,
  testId: "product-image-gallery-preview",
};

