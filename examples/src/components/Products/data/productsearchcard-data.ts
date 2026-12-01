import type { ProductImageGalleryLabels, ProductPickerCardLabels, ProductPickerProduct, ProductSearchCardLabels } from "@simplishelf/opscards";

const searchImageGalleryLabels: ProductImageGalleryLabels = {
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

export const sampleProductSearchCategories: Array<{ id: string; label: string }> = [
  { id: "all", label: "All Categories" },
  ...Array.from(new Set(fetchProducts({ start: 0, end: 100 }).map((p) => p.category).filter(Boolean)))
    .slice(0, 5)
    .map((label) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label })),
];

export const sampleProductSearchLabels: Partial<ProductSearchCardLabels> = {
  placeholder: "Search 1,000+ catalog products by SKU, title, or variant...",
  searchButton: "Search",
  clearButton: "Clear",
  noResultsTemplate: "No matching products for “{query}”. Try another SKU, brand, or category filter.",
};

export const sampleProductSearchPickerLabels: Partial<ProductPickerCardLabels> = {
  imageGalleryLabels: searchImageGalleryLabels,
  addToOrder: "Add to order",
  addedToOrder: "Added to order",
  packaging: "Packaging type",
};

/** Fetches initial search results from mockProductService (serverProducts1000.json). */
export function getSampleProductSearchInitialProducts(): ProductPickerProduct[] {
  return fetchProducts({ start: 0, end: 3 }).map((product) => ({
    productId: product.productId,
    title: product.title,
    brand: product.brand,
    currency: product.currency,
    sku: product.sku,
    price: product.price,
    discount: product.discount,
    isDiscountPercent: product.isDiscountPercent,
    images: product.images,
    variants: product.variants.map((variant) => ({
      productVariantId: variant.productVariantId,
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      colorLabel: variant.colorLabel,
      color: variant.color,
      packagingLabel: variant.packagingLabel,
      price: variant.price,
      availableQuantity: variant.availableQuantity,
    })),
  }));
}

export const sampleProductSearchInitialProducts: ProductPickerProduct[] = getSampleProductSearchInitialProducts();
