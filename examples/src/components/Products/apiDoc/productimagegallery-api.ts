import type { ComponentDoc } from "../../../types";

export const productImageGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-image-gallery",
  name: "ProductImageGallery",
  description: "Shared product image gallery with reusable thumbnail, detail, and carousel layouts that open one consistent photo modal.",
  tags: ["Images", "Gallery", "Product"],
  props: [
    { name: "images", type: "ProductGalleryImageSource", required: false, description: "Gallery image records using src or url with optional alt text or label." },
    { name: "imageVariants", type: "ProductGalleryVariantSource[]", required: false, description: "Variant galleries shown as tabs in the shared modal." },
    { name: "labels", type: "ProductImageGalleryLabels", required: true, description: "Visible gallery text, fallback copy, image labels, and accessible names." },
    { name: "initialVariantId", type: "string | number", required: false, description: "Opens the modal on this variant; defaults to the first variant." },
    { name: "title / variantLabel", type: "string / string", required: false, description: "Product and variant titles displayed in the gallery dialog." },
    { name: "productId / variantId", type: "number / number", required: false, description: "Record identifiers associated with the gallery." },
    { name: "displayMode", type: "'details' | 'thumbnail' | 'carousel' | 'grid'", required: false, default: "'thumbnail'", description: "Layout mode for detail views, thumbnails, carousels, or grid cells." },
    { name: "showOpenGalleryButton / allowGalleryModal / showViewFullGalleryLabel", type: "boolean", required: false, default: "true", description: "Controls gallery trigger visibility and modal opening." },
    { name: "onImageClick", type: "(image: unknown) => void", required: false, description: "Callback fired when an image or thumbnail is clicked." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Logs thumbnail clicks, modal open/close transitions, and variant tab switches." },
  ],
  dataSchema: {
    name: "ProductImageGalleryLabels",
    description: "Required localization and accessible-copy contract for ProductImageGallery extending OpsProductVariantModalLabels.",
    typescriptInterface: `export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  productFallbackInitial: string;
  noImagesMessage: string;
  imageUnavailableTemplate: string; // {productLabel}
  productImagesAriaTemplate: string; // {productLabel}
  openGalleryAriaTemplate: string; // {productLabel}
  closeGalleryAriaTemplate: string; // {productLabel}
  thumbnailsAriaLabel: string;
  imageCollectionCountTemplate: string; // {count}
  openGalleryLabel: string;
  openImageAriaTemplate: string; // {imageLabel}
  viewFullGalleryLabel: string;
}`,
    fields: [
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Image URL array or typed image objects." },
      { name: "imageVariants", type: "ProductGalleryVariantSource[]", required: false, description: "Optional variant gallery datasets for modal tabs." },
      { name: "labels", type: "ProductImageGalleryLabels", required: true, description: "Complete modal and thumbnail copy contract." },
    ],
  },
};
