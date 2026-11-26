import type { ComponentDoc } from "../../../types";

export const productDetailsPhotoGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-details-photo-gallery",
  name: "ProductDetailsPhotoGallery",
  description: "Product image section styled to match the expanded variant card in ViewProductDetails, with simple URL array support and click console logging.",
  tags: ["Images", "Gallery", "ViewDetails"],
  props: [
    { name: "images", type: "ProductGalleryImageSource (string[] | Record | Input[])", required: true, description: "Image URLs or gallery image records for the product or variant." },
    { name: "labels", type: "ProductImageGalleryLabels", required: true, description: "Gallery title, image names, accessibility copy, and fallback labels." },
    { name: "title", type: "string", required: false, description: "Product title passed through to the photo modal." },
    { name: "sectionTitle", type: "string", required: false, description: "Optional heading for the bordered image section." },
    { name: "icon", type: "ReactNode", required: false, description: "Optional custom icon for the section heading." },
    { name: "onImageClick", type: "(image: unknown) => void", required: false, description: "Callback fired when any gallery thumbnail is clicked." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives click and modal interaction telemetry." },
  ],
  dataSchema: {
    name: "ProductDetailsPhotoGalleryProps",
    description: "Bordered photo section props matching ViewProductDetails variant sections.",
    typescriptInterface: `export interface ProductDetailsPhotoGalleryProps {
  images: ProductGalleryImageSource;
  labels: ProductImageGalleryLabels;
  title?: string;
  sectionTitle?: string;
  icon?: ReactNode;
  onImageClick?: (image: unknown) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "images", type: "string[] | Record<string, string>", required: true, description: "Photo URLs or keyed slot map." },
      { name: "labels", type: "ProductImageGalleryLabels", required: true, description: "Gallery and lightbox modal localization labels." },
    ],
  },
};
