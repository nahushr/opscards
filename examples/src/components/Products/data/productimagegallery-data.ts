import type { ProductGalleryVariantSource, ProductImageGalleryLabels } from "@simplishelf/opscards";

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


import { fetchProducts } from "../../../services";

/** Fetches sample gallery images & variants from mockProductService (serverProducts1000.json). */
function getSampleGalleryData() {
  const products = fetchProducts({ start: 0, end: 2, multiVariantOnly: true });
  const baseProduct = products[0];
  const baseVariants = baseProduct.variants;
  const secondProductVariants = products[1]?.variants ?? [];

  const toVariantImages = (imgMap: Record<string, string>, color: string, size: string) =>
    Object.entries(imgMap ?? {})
      .filter(([, url]) => typeof url === "string" && Boolean(url.trim()))
      .map(([key, url]) => ({
        src: url,
        alt: `${color} ${size} · ${key}`,
      }));

  const mVariants: ProductGalleryVariantSource[] = [
    { ...baseVariants[0], sizeLabel: "M", colorLabel: "Glacier Blue", color: "#7BA7C7", sku: "OPS-M-GLB-1", upc: "850041230001", packageType: "Single Unit", packageQuantity: 1, packageUnit: "unit" },
    { ...baseVariants[1] ?? baseVariants[0], sizeLabel: "M", colorLabel: "Forest Green", color: "#315842", sku: "OPS-M-FGR-2", upc: "850041230002", packageType: "6-Pack Box", packageQuantity: 6, packageUnit: "box" },
    { ...baseVariants[2] ?? baseVariants[0], sizeLabel: "M", colorLabel: "Charcoal", color: "#374151", sku: "OPS-M-CHR-3", upc: "850041230003", packageType: "Single Unit", packageQuantity: 1, packageUnit: "unit" },
  ].map((v, idx) => ({
    id: `m-${idx + 1}`,
    productId: baseProduct.productId,
    sku: v.sku,
    upc: v.upc,
    sizeLabel: v.sizeLabel,
    colorLabel: v.colorLabel,
    color: v.color,
    colorHex: v.color,
    packageType: v.packageType,
    packageQuantity: v.packageQuantity,
    packageUnit: v.packageUnit,
    label: `${v.sizeLabel} · ${v.colorLabel} · ${v.packageType}`,
    previewUrl: v.images.main,
    images: toVariantImages(v.images, v.colorLabel, v.sizeLabel),
  }));

  const lVariants: ProductGalleryVariantSource[] = [
    { ...(baseVariants[3] ?? baseVariants[0]), sizeLabel: "L", colorLabel: "Charcoal", color: "#374151", sku: "OPS-L-CHR-1", upc: "850041230011", packageType: "Single Unit", packageQuantity: 1, packageUnit: "unit" },
    { ...(baseVariants[4] ?? baseVariants[0]), sizeLabel: "L", colorLabel: "Burgundy", color: "#71384C", sku: "OPS-L-BRG-2", upc: "850041230012", packageType: "6-Pack Box", packageQuantity: 6, packageUnit: "box" },
    { ...(secondProductVariants[0] ?? baseVariants[0]), sizeLabel: "L", colorLabel: "Slate Blue", color: "#66788E", sku: "OPS-L-SLT-3", upc: "850041230013", packageType: "24-Pack Master Carton", packageQuantity: 24, packageUnit: "carton" },
    { ...(secondProductVariants[1] ?? baseVariants[0]), sizeLabel: "L", colorLabel: "Sandstone", color: "#C8B99B", sku: "OPS-L-SND-4", upc: "850041230014", packageType: undefined, packageQuantity: undefined, packageUnit: undefined },
  ].map((v, idx) => ({
    id: `l-${idx + 1}`,
    productId: baseProduct.productId,
    sku: v.sku,
    upc: v.upc,
    sizeLabel: v.sizeLabel,
    colorLabel: v.colorLabel,
    color: v.color,
    colorHex: v.color,
    packageType: v.packageType,
    packageQuantity: v.packageQuantity,
    packageUnit: v.packageUnit,
    label: [v.sizeLabel, v.colorLabel, v.packageType].filter(Boolean).join(" · "),
    previewUrl: v.images.main,
    images: toVariantImages(v.images, v.colorLabel, v.sizeLabel),
  }));

  const imageVariants: ProductGalleryVariantSource[] = [...mVariants, ...lVariants];
  return { images: mVariants[0].images ?? [], imageVariants };
}

const sampleGallery = getSampleGalleryData();
export const sampleGalleryImages = sampleGallery.images;
export const sampleGalleryImageVariants: ProductGalleryVariantSource[] = sampleGallery.imageVariants;

