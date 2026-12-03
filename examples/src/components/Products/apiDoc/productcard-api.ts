import type { ComponentDoc } from "../../../types";

export const productCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-card",
  name: "ProductCard",
  description: "Responsive catalog card extending OpsCardProps<ProductCardData> with multi-pack options, color/size selectors, dynamic pricing, stock states, specs, and add-to-cart actions.",
  tags: ["Catalog", "Merchandising", "B2B Storefront", "Multi-Pack", "Amazon Variants"],
  props: [
    { name: "data / products", type: "ProductCardData | ProductCardData[]", required: true, description: "Single product record or array rendered as a responsive multi-product grid." },
    { name: "labels", type: "ProductCardLabels", required: true, description: "Visible labels and accessible copy for favorites, variant selectors, pricing, SKU, quantity, and cart actions." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional gallery copy and modal labels." },
    { name: "isFavorite / onFavoriteToggle", type: "boolean / (isFavorite, data) => void", required: false, description: "Controlled favorite state and toggle callback." },
    { name: "onClick / onHover", type: "(data: ProductCardData) => void", required: false, description: "Card click and hover handlers (inherited from OpsCardProps)." },
    { name: "onVariantChange / onSizeChange / onColorChange / onPackageQuantityChange", type: "callbacks", required: false, description: "Variant selector callbacks triggered on size, color, or package selection." },
    { name: "onAddToCart / onQuantityChange / onRemoveFromCart", type: "callbacks", required: false, description: "Cart action and quantity callbacks." },
    { name: "onProductImageClick / renderImageGallery", type: "(image: OpsImageClickPayload, data, variant?) => void / custom renderer", required: false, description: "Gallery click handler and optional custom gallery trigger." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional caller-controlled pills rendered via GridChip." },
    { name: "addToCartIcon / addToCartLabel", type: "ReactNode / string", required: false, description: "Optional icon and label override for Add to Cart." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Hides outer white background card frame (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsCardProps<ProductCardData>, OpsImageClickPayload, OpsChipSpec, RegionFormat, ProductImage

export type ProductCardProps = Omit<OpsCardProps<ProductCardData>, "data"> & {
  labels: ProductCardLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  chips?: readonly OpsChipSpec[];
  addToCartIcon?: ReactNode;
  addToCartLabel?: string;
  onFavoriteToggle?: (isFavorite: boolean, data: ProductCardData) => void;
  onRemoveFromCart?: (data: ProductCardData) => void;
  onVariantChange?: (variant: ProductCardVariantData, data: ProductCardData) => void;
  onSizeChange?: (size: string, variant: ProductCardVariantData, data: ProductCardData) => void;
  onColorChange?: (color: string, variant: ProductCardVariantData, data: ProductCardData) => void;
  onPackageQuantityChange?: (packageQuantity: string | number, variant: ProductCardVariantData, data: ProductCardData) => void;
  onProductImageClick?: (image: OpsImageClickPayload, data: ProductCardData, variant?: ProductCardVariantData) => void;
  onAddToCart?: (data: ProductCardData, variant?: ProductCardVariantData) => void;
  onQuantityChange?: (quantity: number, data: ProductCardData, variant?: ProductCardVariantData) => void;
  renderImageGallery?: (params: { data: ProductCardData; variant?: ProductCardVariantData; images: ProductImage[] }) => ReactNode;
  testId?: string;
} & ({ data: ProductCardData | ProductCardData[]; products?: never; isFavorite?: boolean } | { data?: never; products: ProductCardData[]; isFavorite?: never });

export interface ProductCardVariantData extends RegionFormat {
  id?: string | number;
  label?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  packLabel?: string;
  pack?: number | string;
  sku?: string;
  imageUrl?: string;
  images?: ProductImage[];
  price?: number;
  compareAtPrice?: number;
  discountPercent?: number;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  specs?: Record<string, string | number>;
  available?: boolean;
  alreadyAdded?: boolean;
  itemsAvailable?: number | null;
}

export interface ProductCardData extends RegionFormat {
  id?: string;
  title: string;
  brand?: string;
  category?: string;
  imageUrl?: string;
  images?: ProductImage[];
  description?: string;
  sku?: string;
  price?: number;
  compareAtPrice?: number;
  discountPercent?: number;
  currency?: string;
  currencyCountryCode?: string;
  promoChip?: { label: string; color: string };
  packGroupLabel?: string;
  specs?: Record<string, string | number>;
  variants?: ProductCardVariantData[];
}`,
  },
};
