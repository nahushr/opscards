import type { ComponentDoc } from "../../../types";

export const storefrontFavouriteProductCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-favourite-product-card",
  name: "StorefrontFavouriteProductCard",
  description: "Compact customer-facing wishlist card extending OpsBaseComponentProps and OpsPolicyCallbacks with thumbnail gallery, variant metadata, cart actions, and expandable ProductSubDetailsComponent.",
  tags: ["Wishlist", "Favourites", "Storefront", "SubDetails"],
  props: [
    { name: "product / items", type: "Product / readonly StorefrontFavouriteProductItem[]", required: false, description: "Single favourite product or array of favourite items." },
    { name: "labels / productDetailsLabels", type: "StorefrontFavouriteProductCardLabels / ProductSubDetailsComponentLabels", required: true, description: "Card copy and expanded ProductSubDetailsComponent labels." },
    { name: "imageUrl / images / imageVariants / imageGalleryLabels", type: "media & gallery props", required: false, description: "Primary image URL, OpsGalleryImageSource, variant gallery records, and labels." },
    { name: "priceLabel / originalPriceLabel / stockState", type: "string / string | null / stock enum", required: false, description: "Formatted current/original price and stock availability state." },
    { name: "currentInCart / maxQuantity", type: "number / number", required: false, description: "Cart quantity and upper purchase limit." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional custom pills rendered via GridChip." },
    { name: "moveToCartIcon / moveToCartLabel", type: "ReactNode / string", required: false, description: "Optional override for Move to Cart button icon and text." },
    { name: "onMoveToCart / onRemove / onQuantityChange", type: "callbacks", required: true, description: "Move to cart, wishlist removal, and quantity change handlers." },
    { name: "onImageClick / onWarrantyClick / onReturnPolicyClick / onPolicyClose", type: "callbacks", required: false, description: "Shared image and OpsPolicyCallbacks handlers." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, OpsPolicyCallbacks, OpsImageClickPayload, OpsChipSpec,
// OpsGalleryImageSource, OpsGalleryVariantBase, Product

export type StorefrontFavouriteProductCardProps = OpsBaseComponentProps &
  OpsPolicyCallbacks<StorefrontFavouriteProductItem> & {
    product?: Product;
    items?: readonly StorefrontFavouriteProductItem[];
    labels: StorefrontFavouriteProductCardLabels;
    productDetailsLabels: ProductSubDetailsComponentLabels;
    imageUrl?: string | null;
    images?: OpsGalleryImageSource;
    imageVariants?: readonly OpsGalleryVariantBase[];
    imageGalleryLabels?: ProductImageGalleryLabels;
    priceLabel?: string;
    originalPriceLabel?: string | null;
    stockState?: "in-stock" | "low-stock" | "out-of-stock";
    currentInCart?: number;
    maxQuantity?: number;
    chips?: readonly OpsChipSpec[];
    moveToCartIcon?: ReactNode;
    moveToCartLabel?: string;
    onMoveToCart: (item?: StorefrontFavouriteProductItem) => void;
    onRemove: (item?: StorefrontFavouriteProductItem) => void;
    onQuantityChange?: (quantity: number, item?: StorefrontFavouriteProductItem) => void;
    onImageClick?: (image: OpsImageClickPayload, item?: StorefrontFavouriteProductItem) => void;
  };

export interface StorefrontFavouriteProductItem {
  product: Product;
  imageUrl?: string | null;
  images?: OpsGalleryImageSource;
  imageVariants?: readonly OpsGalleryVariantBase[];
  priceLabel: string;
  originalPriceLabel?: string | null;
  stockState: "in-stock" | "low-stock" | "out-of-stock";
  currentInCart: number;
  maxQuantity: number;
  chips?: readonly OpsChipSpec[];
  testId?: string;
}`,
  },
};
