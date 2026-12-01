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


import { fetchProducts } from "../../../services";

/** Fetches sample GridProductDetailsCell props from mockProductService (serverProducts1000.json). */
export function getSampleGridProductDetailsProps(): GridProductDetailsCellProps {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const firstVariant = product.variants[0];
  const cellVariants = product.variants.map((variant) => ({
    id: variant.productVariantId,
    label: `${variant.sizeLabel} · ${variant.colorLabel}`,
    sizeLabel: variant.sizeLabel,
    colorLabel: variant.colorLabel,
    color: variant.color,
    sku: variant.sku,
    price: variant.price,
    images: Object.values(variant.images).map((url, idx) => ({
      url,
      label: `View ${idx + 1}`,
    })),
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
      images: cellVariants[0]?.images ?? product.images,
      imageVariants: cellVariants,
    },
    imageGalleryLabels: cellImageGalleryLabels,
    price: `$${firstVariant.price.toFixed(2)}`,
    compareAtPrice: `$${(firstVariant.price * 1.15).toFixed(2)}`,
    discountLabel: firstVariant.discount ? `${firstVariant.discount}% OFF` : undefined,
    availabilityLabel: `In stock · ${firstVariant.availableQuantity} units`,
    availabilityTone: "success",
    chips: [
      { label: "Requires shipping", tone: "green" },
      { label: "Fast mover", tone: "blue" },
    ],
  };
}

export const sampleGridProductDetailsProps: GridProductDetailsCellProps = getSampleGridProductDetailsProps();
