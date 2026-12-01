import type { ProductImageGalleryLabels } from "@simplishelf/opscards";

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


import { fetchProducts } from "../../../services";

const IMAGE_NAMES = [
  "Main Front View",
  "Angled Studio Shot",
  "Back Profile",
  "Left Side View",
  "Right Side View",
  "Top Down View",
  "Bottom Base View",
  "Collar & Stitching Detail",
  "Zipper Hardware Close-up",
  "Pocket Interior",
  "Fabric Texture Macro",
  "Care & Material Label",
  "Packaging Box Front",
  "Packaging Box Side",
  "6-Pack Master Carton",
  "Barcode & SKU Label",
  "Folded Retail View",
  "Hanging Display",
  "Outdoor Lifestyle 1",
  "Outdoor Lifestyle 2",
  "Water Resistance Test",
  "Cuff & Hem Detail",
  "Hood & Lining",
  "Reflective Trim",
  "Quality Inspection Tag",
];

export interface SampleDetailsPhotoItem {
  url: string;
  name: string;
}

export const sampleDetailsPhotoVariant = {
  sizeLabel: "Large",
  colorLabel: "Glacier Blue",
  color: "#2563EB",
  packageType: "6-Pack Box",
};

/** Fetches 25 photo gallery items ({ url, name }) from mockProductService (serverProducts1000.json). */
function getSampleDetailsPhotos(): SampleDetailsPhotoItem[] {
  const products = fetchProducts({ start: 0, end: 15 });
  const pool = Array.from(
    new Set(
      products.flatMap((product) =>
        product.images.map((img) => img.url).filter(Boolean),
      ),
    ),
  );
  return IMAGE_NAMES.map((name, index) => ({
    url: pool[index % pool.length],
    name,
  }));
}

export const sampleDetailsPhotos: SampleDetailsPhotoItem[] = getSampleDetailsPhotos();

export const productDetailsPhotoGalleryTestId = "product-details-photo-gallery";
