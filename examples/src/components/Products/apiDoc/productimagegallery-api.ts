import type { ComponentDoc } from "../../../types";

export const productImageGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-image-gallery",
  name: "ProductImageGallery",
  description: "Shared product image gallery with reusable thumbnail, detail, and carousel layouts that open one consistent photo modal.",
  tags: ["Images", "Gallery", "Product"],
  props: [
    { name: "images", type: "ProductGalleryImageSource", required: false, description: "Gallery image records using src or url with optional alt text or label." },
    { name: "imageVariants", type: "ProductGalleryVariantSource[]", required: false, description: "Variant galleries shown in the shared modal (with color, size, packaging, SKU, and UPC inspector)." },
    { name: "labels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional visible gallery text, fallback copy, image labels, and accessible names." },
    { name: "initialVariantId", type: "string | number", required: false, description: "Opens the modal on this variant; defaults to the first variant." },
    { name: "variantModalType", type: '"auto" | "picker" | "tabs"', required: false, default: '"auto"', description: "Modal style when clicking the gallery thumbnail." },
    { name: "title / variantLabel", type: "string / string", required: false, description: "Optional product and variant titles displayed in the gallery dialog." },
    { name: "productId / variantId", type: "number / number", required: false, description: "Record identifiers associated with the gallery." },
    { name: "displayMode", type: "'details' | 'thumbnail' | 'carousel' | 'grid'", required: false, default: "'thumbnail'", description: "Layout mode for detail views, thumbnails, carousels, or grid cells." },
    { name: "size", type: "number", required: false, description: "Optional square gallery size in pixels (defaults to 160px in thumbnail mode)." },
    { name: "showImageLabels / showOpenGalleryButton / allowGalleryModal / showViewFullGalleryLabel / interactive", type: "boolean", required: false, default: "true", description: "Controls labels, gallery trigger visibility, modal opening, and interactivity." },
    { name: "onImageClick / onGalleryOpen / onGalleryClose / onVariantTabChange", type: "callbacks", required: false, description: "Callbacks fired on image click, modal open/close, and variant changes." },
    { name: "className / style", type: "string / CSSProperties", required: false, description: "Custom class name and inline style overrides for the gallery container." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to thumbnails, open trigger, featured image, and modal controls for Playwright testing." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductImageGalleryProps {
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  labels?: ProductImageGalleryLabels;
  initialVariantId?: string | number;
  variantModalType?: "tabs" | "picker" | "auto";
  productId?: number;
  variantId?: number;
  variantLabel?: string;
  title?: string;
  displayMode?: "details" | "thumbnail" | "carousel" | "grid";
  size?: number;
  fallbackLabel?: string;
  showImageLabels?: boolean;
  showOpenGalleryButton?: boolean;
  allowGalleryModal?: boolean;
  showViewFullGalleryLabel?: boolean;
  interactive?: boolean;
  onImageClick?: (image: { key: string; label: string; url: string; index: number }) => void;
  onGalleryOpen?: (variantId?: string | number) => void;
  onGalleryClose?: () => void;
  onVariantTabChange?: (variant: ProductGalleryVariantSource) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
  },
};
