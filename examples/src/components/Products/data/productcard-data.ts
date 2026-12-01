import type { ProductCardData, ProductCardLabels, ProductCardVariantData, ProductImageGalleryLabels } from "@simplishelf/opscards";
import { fetchProducts } from "../../../services";

const productCardImageGalleryLabels: ProductImageGalleryLabels = {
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


/** Fetches ProductCard showcase items from mockProductService (serverProducts1000.json). */
export function getSampleProductCards(): ProductCardData[] {
  const catalog = [
    ...fetchProducts({ start: 0, end: 2, multiVariantOnly: true }),
    ...fetchProducts({ start: 4, end: 7 }),
  ];

  return catalog.map((product, index): ProductCardData => {
    const primaryImage = product.images[0]?.url ?? "/products/quilted-jacket.jpg";
    return {
      id: `PROD-${product.productId}`,
      title: product.title,
      brand: product.brand,
      category: product.category,
      promoChip: index === 0 ? { label: "Featured", color: "#17191b" } : undefined,
      imageUrl: primaryImage,
      images: product.images.map((img) => ({ src: img.url, alt: img.label })),
      description: product.variants[0]?.descriptionHtml.replace(/<[^>]+>/g, "") ?? "",
      sku: product.sku,
      price: product.price,
      compareAtPrice: product.discount ? Number((product.price * 1.15).toFixed(2)) : undefined,
      currency: product.currency,
      currencyDisplay: "symbol",
      locale: "en-US",
      timeZone: "America/New_York",
      amountInMinorUnits: false,
      minorUnits: 2,
      badge: index === 0 ? "High Velocity Stock" : undefined,
      specs: {
        Category: product.category,
        Material: product.variants[0]?.material ?? "Technical blend",
        Condition: product.variants[0]?.condition ?? "New",
      },
      variants: product.variants.map((variant): ProductCardVariantData => ({
        id: String(variant.productVariantId),
        color: variant.color,
        colorLabel: variant.colorLabel,
        sizeLabel: variant.sizeLabel,
        sku: variant.sku,
        imageUrl: variant.images.main ?? primaryImage,
        price: variant.price,
        itemsAvailable: variant.availableQuantity,
      })),
    };
  });
}

export const sampleProductCards: ProductCardData[] = getSampleProductCards();
export const sampleProductData: ProductCardData = sampleProductCards[0];
export const sampleMultiPackProduct: ProductCardData = sampleProductCards[1] ?? sampleProductCards[0];

export const sampleProductCardLabels: ProductCardLabels = {
  carouselRoleDescription: "carousel",
  addToFavoritesTemplate: "Add {productTitle} to favorites",
  removeFromFavoritesTemplate: "Remove {productTitle} from favorites",
  selectedVariantLabel: "Selected variant",
  variantLabel: "Variant",
  optionTemplate: "Option {index}",
  currencyRegionTemplate: "{countryCode} currency region",
  discountTemplate: "{percent}% off",
  colorLabel: "Color",
  chooseColorTemplate: "Choose {productTitle} color",
  selectColorTemplate: "Select {color} color for {productTitle}",
  colorUnavailableTemplate: "{color} color (Out of stock for this selection)",
  selectionUnavailableTemplate: "{value} (Out of stock for this selection)",
  unavailableTemplate: "Unavailable: {value}",
  sizeLabel: "Size",
  chooseSizeTemplate: "Choose {productTitle} size",
  selectSizeTemplate: "Select {productTitle} size {size}",
  packageQuantityLabel: "Package Quantity",
  choosePackageTemplate: "Choose {productTitle} {packageLabel}",
  selectPackageTemplate: "Select {package} for {productTitle}",
  chooseVariantTemplate: "Choose {productTitle} variant",
  removeFromCartTemplate: "Remove {productTitle} from cart",
  removeLabel: "Remove",
  viewProductTemplate: "View {productTitle}",
  discountAriaTemplate: "Discount: {discount}",
  productSpecificationsLabel: "Product specifications",
  specificationValueTemplate: "{label}: {value}",
  skuLabel: "SKU",
  quantityLabel: "Qty",
  decreaseQuantityTemplate: "Decrease {productTitle} quantity",
  increaseQuantityTemplate: "Increase {productTitle} quantity",
  productQuantityTemplate: "{productTitle} quantity",
  addToCartTemplate: "Add {productTitle}{variantLabel} to cart",
  addActionLabel: "Add to cart",
  unavailableLabel: "Out of stock",
};


export const productCardImageGalleryLabelsExport: ProductImageGalleryLabels = productCardImageGalleryLabels;
