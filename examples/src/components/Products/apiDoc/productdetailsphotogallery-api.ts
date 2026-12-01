import type { ComponentDoc } from "../../../types";

export const productDetailsPhotoGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-details-photo-gallery",
  name: "ProductDetailsPhotoGallery",
  description: "Product image section styled to match the expanded variant card in ViewProductDetails, with simple URL array support and click console logging.",
  tags: ["Images", "Gallery", "ViewDetails"],
  props: [
    { name: "images", type: "ProductGalleryImageSource (Array<{ url, name } | string>)", required: true, description: "Image entries ({ url, name } / { url, label }) or URL strings for the product or variant." },
    { name: "labels", type: "ProductImageGalleryLabels", required: false, description: "Gallery title, image names, accessibility copy, and fallback labels." },
    { name: "sizeLabel", type: "string", required: false, description: "Variant size label displayed in a chip above the gallery." },
    { name: "colorLabel", type: "string", required: false, description: "Variant color label displayed in a chip above the gallery." },
    { name: "color", type: "string", required: false, description: "Hex/CSS color rendered as a swatch dot next to colorLabel." },
    { name: "packageType", type: "string", required: false, description: "Variant packaging type displayed in a chip above the gallery." },
    { name: "onImageClick", type: "(image: { key: string; label: string; url: string; index: number }) => void", required: false, description: "Callback fired when any gallery thumbnail is clicked." },
    { name: "style", type: "CSSProperties", required: false, description: "Optional inline style overrides for the outer gallery section." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to variant chips, gallery header, count, featured image, thumbnails, and labels." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductDetailsPhotoGalleryProps {
  images: ProductGalleryImageSource;
  labels?: ProductImageGalleryLabels;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  packageType?: string;
  onImageClick?: (image: { key: string; label: string; url: string; index: number }) => void;
  style?: CSSProperties;
  testId?: string;
}

export interface ProductGalleryImageInput {
  url?: string;
  name?: string;
  label?: string;
  key?: string;
  src?: string;
  alt?: string;
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];

export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string;
  productFallbackLabel: string;
  productFallbackInitial: string;
  noImagesMessage: string;
  imageUnavailableTemplate: string;
  productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string;
  previousImageAriaLabel: string;
  nextImageAriaLabel: string;
  thumbnailsAriaLabel: string;
  chooseImageAriaLabel: string;
  showImageAriaTemplate: string;
  imageAltTemplate: string;
  imageCountTemplate: string;
  imageCollectionCountTemplate: string;
  openGalleryLabel: string;
  openImageAriaTemplate: string;
  viewFullGalleryLabel: string;
  additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string;
  variantGalleryTitleTemplate?: string;
  variantPhotoPickerLabel?: string;
}`,
  },
};
