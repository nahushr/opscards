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


export const sampleProductSearchCategories = [
  { id: "all", label: "All Categories" },
  { id: "outerwear", label: "Outerwear & Jackets" },
  { id: "layers", label: "Performance Layers" },
  { id: "footwear", label: "Footwear" },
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

export const sampleProductSearchInitialProducts: ProductPickerProduct[] = [
  {
    productId: 1000,
    title: "Alpine Down Hooded Jacket",
    brand: "Ridge Line Pro",
    currency: "USD",
    sku: "OPS-1000",
    price: 140,
    discount: 15,
    isDiscountPercent: true,
    images: [{ url: "/products/quilted-jacket.jpg", label: "Front" }],
    variants: [
      { productVariantId: 5001, sku: "OPS-1000-M", sizeLabel: "Medium", colorLabel: "Forest", color: "#1f5d42", packagingLabel: "Standard Carton", price: 140, availableQuantity: 60 },
      { productVariantId: 5002, sku: "OPS-1000-L", sizeLabel: "Large", colorLabel: "Black", color: "#17191b", packagingLabel: "Fragile Cushioned Box", price: 145, availableQuantity: 42 },
    ],
  },
  {
    productId: 1001,
    title: "Merino Alpine Jogger",
    brand: "Highland Technical",
    currency: "USD",
    sku: "OPS-1001",
    price: 72,
    images: [{ url: "/products/outerwear-rack.jpg", label: "Front" }],
    variants: [
      { productVariantId: 5003, sku: "OPS-1001-OS-BLK", sizeLabel: "One Size", colorLabel: "Alpine Black", color: "#111827", packagingLabel: "Insulated Mailer", price: 72, availableQuantity: 45 },
    ],
  },
];
