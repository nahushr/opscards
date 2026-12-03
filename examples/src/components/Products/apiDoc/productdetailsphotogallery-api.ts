import type { ComponentDoc } from "../../../types";

export const productDetailsPhotoGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-details-photo-gallery",
  name: "ProductDetailsPhotoGallery",
  description: "Details-mode photo gallery extending ProductImageGalleryProps with variant Size, Color (swatch), and Packaging chips above the image grid.",
  tags: ["Images", "Gallery", "ViewDetails"],
  props: [
    { name: "images", type: "OpsGalleryImageSource (Array<{ url, name } | string>)", required: true, description: "Image entries ({ url, name } / { url, label }) or URL strings for the product or variant." },
    { name: "labels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Gallery title, image names, accessibility copy, and fallback labels." },
    { name: "sizeLabel / colorLabel / color / packageType", type: "string", required: false, description: "Variant Size, Color (+ swatch hex/CSS color), and Packaging displayed in chips above the gallery." },
    { name: "onImageClick", type: "(image: OpsImageClickPayload) => void", required: false, description: "Callback fired when any gallery thumbnail is clicked." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, default: 'testId: "product-details-photo-gallery"', description: "Hides outer white card frame (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// ProductImageGalleryProps, OpsGalleryImageSource, OpsGalleryImageInput, OpsImageClickPayload

export interface ProductDetailsPhotoGalleryProps
  extends Omit<ProductImageGalleryProps, "title" | "variantLabel"> {
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  packageType?: string;
}`,
  },
};
