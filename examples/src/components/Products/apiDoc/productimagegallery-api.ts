import type { ComponentDoc } from "../../../types";

export const productImageGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-image-gallery",
  name: "ProductImageGallery",
  description: "Shared image gallery extending OpsBaseComponentProps with reusable thumbnail, detail, and carousel layouts and variant photo inspector modals.",
  tags: ["Images", "Gallery", "Product"],
  props: [
    { name: "images", type: "OpsGalleryImageSource", required: false, description: "Gallery image records using src or url with optional alt, label, or name." },
    { name: "imageVariants", type: "readonly OpsGalleryVariantBase[]", required: false, description: "Variant galleries shown in the shared modal (with cascading Size -> Color -> Packaging, SKU, and UPC inspector)." },
    { name: "labels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional visible gallery text, fallback copy, image labels, and accessible names." },
    { name: "initialVariantId", type: "string | number", required: false, description: "Opens the modal on this variant; defaults to the first variant." },
    { name: "variantModalType", type: '"auto" | "picker" | "tabs"', required: false, default: '"auto"', description: "Modal style when clicking the gallery thumbnail." },
    { name: "title / variantLabel / productId / variantId", type: "string / string / number / number", required: false, description: "Optional identifiers and titles displayed in the gallery dialog." },
    { name: "displayMode / size / fallbackLabel", type: "OpsGalleryDisplayMode / number / string", required: false, default: 'displayMode: "thumbnail"', description: "Layout mode ('details' | 'thumbnail' | 'carousel' | 'grid'), size in px, and fallback initial." },
    { name: "showImageLabels / showOpenGalleryButton / allowGalleryModal / showViewFullGalleryLabel / interactive", type: "boolean", required: false, default: "true", description: "Controls image label visibility, gallery trigger, modal opening, and interactivity." },
    { name: "onImageClick / onGalleryOpen / onGalleryClose / onVariantTabChange", type: "callbacks", required: false, description: "Callbacks fired with OpsImageClickPayload, modal open/close, and variant changes." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, OpsGalleryImageSource, OpsGalleryVariantBase, OpsGalleryDisplayMode, OpsImageClickPayload

export interface ProductImageGalleryProps extends OpsBaseComponentProps {
  labels?: ProductImageGalleryLabels;
  images?: OpsGalleryImageSource;
  imageVariants?: readonly OpsGalleryVariantBase[];
  initialVariantId?: string | number;
  variantModalType?: "tabs" | "picker" | "auto";
  productId?: number;
  variantId?: number;
  variantLabel?: string;
  title?: string;
  displayMode?: OpsGalleryDisplayMode;
  size?: number;
  fallbackLabel?: string;
  showImageLabels?: boolean;
  showOpenGalleryButton?: boolean;
  allowGalleryModal?: boolean;
  showViewFullGalleryLabel?: boolean;
  interactive?: boolean;
  onImageClick?: (image: OpsImageClickPayload) => void;
  onGalleryOpen?: (variantId?: string | number) => void;
  onGalleryClose?: () => void;
  onVariantTabChange?: (variant: OpsGalleryVariantBase) => void;
}`,
  },
};
