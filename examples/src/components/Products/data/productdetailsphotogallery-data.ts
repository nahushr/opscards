import type { ProductDetailsPhotoGalleryProps, ProductImageGalleryLabels } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const sampleDetailsPhotoGalleryLabels: ProductImageGalleryLabels = {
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

export interface SampleDetailsPhotoItem {
  url: string;
  name: string;
}

const sampleDetailsProduct = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
const sampleDetailsVariant = sampleDetailsProduct.variants[0];

export const sampleDetailsPhotoVariant = {
  sizeLabel: sampleDetailsVariant.sizeLabel,
  colorLabel: sampleDetailsVariant.colorLabel,
  color: sampleDetailsVariant.color,
  packageType: sampleDetailsVariant.packageType || "6-Pack Box",
};

export const sampleDetailsPhotos: SampleDetailsPhotoItem[] = Object.entries(sampleDetailsVariant.images ?? {})
  .filter(([, url]) => typeof url === "string" && Boolean(url.trim()))
  .map(([name, url]) => ({ url, name }));

export const productDetailsPhotoGalleryTestId = "product-details-photo-gallery";

export const productDetailsPhotoGalleryProps: ProductDetailsPhotoGalleryProps = {
  testId: productDetailsPhotoGalleryTestId,
  images: sampleDetailsPhotos,
  labels: sampleDetailsPhotoGalleryLabels,
  sizeLabel: sampleDetailsPhotoVariant.sizeLabel,
  colorLabel: sampleDetailsPhotoVariant.colorLabel,
  color: sampleDetailsPhotoVariant.color,
  packageType: sampleDetailsPhotoVariant.packageType,
  onImageClick: (img) =>
    logToShowcaseConsole(`[ProductDetailsPhotoGallery] imageClick: ${JSON.stringify(img)}`),
};
