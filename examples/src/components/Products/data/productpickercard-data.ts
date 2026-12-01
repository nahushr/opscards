import type { ProductImageGalleryLabels, ProductPickerCardLabels, ProductPickerProduct } from "@simplishelf/opscards";

const pickerImageGalleryLabels: ProductImageGalleryLabels = {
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


const pickerVariantImageLabels: ProductPickerCardLabels["variantImageLabels"] = {
  main: "Main image", top: "Top", bottom: "Bottom", front: "Front", back: "Back",
  right: "Right", left: "Left", details: "Details", defect: "Defect",
  additional1: "Additional 1", additional2: "Additional 2", additional3: "Additional 3",
};

export const sampleProductPickerCardLabels: ProductPickerCardLabels = {
  imageGalleryLabels: pickerImageGalleryLabels,
  variantImageLabels: pickerVariantImageLabels,
  variantLabelTemplate: "Variant #{variantId}",
  outOfStock: "Out of stock",
  onlyCountLeftTemplate: "Only {count} left",
  inStock: "In stock",
  stockUnavailable: "Stock unavailable",
  availableTemplate: "{count} available",
  sku: "SKU",
  model: "Model",
  availability: "Availability",
  productImageFallback: "No image",
  percentOffTemplate: "{percent}% OFF",
  amountOffTemplate: "{amount} OFF",
  sizing: "Size",
  color: "Color",
  packaging: "Packaging type",
  unspecifiedOption: "Standard",
  variantSelectorAriaTemplate: "Select {dimension} for {title}",
  quantityAndPricing: "Quantity and pricing",
  quantity: "Quantity",
  decreaseQuantity: "Decrease quantity",
  increaseQuantity: "Increase quantity",
  pricePerUnit: "Price per unit",
  lineTotal: "Line total",
  productQuantityAriaTemplate: "Order quantity for {title}",
  productPriceAriaTemplate: "Unit price for {title}",
  addedToOrder: "Added to order",
  addToOrder: "Add to order",
};

export const sampleProductPickerPackagingOptions = [
  { value: "Standard Carton", label: "Standard Carton" },
  { value: "Fragile Cushioned Box", label: "Fragile Cushioned Box" },
  { value: "Insulated Mailer", label: "Insulated Mailer" },
  { value: "Heavy-Duty Pallet", label: "Heavy-Duty Pallet" },
];

import { fetchProducts } from "../../../services";

/** Fetches sample picker products from mockProductService (serverProducts1000.json). */
export function getSampleProductPickerProducts(): ProductPickerProduct[] {
  return fetchProducts({ start: 0, end: 2, multiVariantOnly: true }).map((product, index) => ({
    productId: product.productId,
    title: product.title,
    brand: product.brand,
    currency: product.currency,
    sku: product.sku,
    packagingType: sampleProductPickerPackagingOptions[index % sampleProductPickerPackagingOptions.length].value,
    packagingOptions: sampleProductPickerPackagingOptions,
    images: product.images,
    variants: product.variants.map((variant) => ({
      productVariantId: variant.productVariantId,
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      colorLabel: variant.colorLabel,
      color: variant.color,
      packagingLabel: variant.packagingLabel,
      price: variant.price,
      discount: variant.discount,
      isDiscountPercent: variant.isDiscountPercent,
      availableQuantity: variant.availableQuantity,
      images: variant.images,
    })),
  }));
}

export const sampleProductPickerProducts: ProductPickerProduct[] = getSampleProductPickerProducts();
export const sampleProductPickerProduct: ProductPickerProduct = sampleProductPickerProducts[0];
