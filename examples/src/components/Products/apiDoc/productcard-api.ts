import type { ComponentDoc } from "../../../types";

export const productCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-card",
  name: "ProductCard",
  description: "Responsive catalog card with coordinated size, color, and packaging selectors. Selecting an available variant updates its pricing and stock; product-wide fixed attributes render as labels, while unavailable combinations remain visible as crossed-out choices.",
  tags: ["Catalog", "Merchandising", "B2B Storefront", "Multi-Pack", "Amazon Variants"],
  props: [
    { name: "data", type: "ProductCardData | ProductCardData[]", required: true, description: "Required when `products` is omitted; accepts one record or an array." },
    { name: "products", type: "ProductCardData[]", required: true, description: "Alternative required input when `data` is omitted; renders a responsive multi-product grid." },
    { name: "labels", type: "ProductCardLabels", required: true, description: "Visible labels and accessible copy for favorites, variant selectors, pricing, SKU, quantity, and cart actions." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional gallery copy and modal labels." },
    { name: "isFavorite / onFavoriteToggle", type: "boolean / (isFavorite, data) => void", required: false, description: "Controlled favorite state and toggle callback." },
    { name: "onClick / onHover", type: "(data: ProductCardData) => void", required: false, description: "Card click and hover handlers (inherited from OpsCardProps)." },
    { name: "onVariantChange / onSizeChange / onColorChange / onPackageQuantityChange", type: "callbacks", required: false, description: "Variant selector callbacks triggered on size, color, or package selection." },
    { name: "onAddToCart / onQuantityChange / onRemoveFromCart", type: "callbacks", required: false, description: "Cart action and quantity callbacks." },
    { name: "onProductImageClick / renderImageGallery", type: "(image: OpsImageClickPayload, data, variant?) => void / custom renderer", required: false, description: "Gallery click handler and optional custom gallery trigger." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional caller-controlled promotional chips rendered in a horizontally scrollable row below the product options." },
    { name: "addToCartIcon / addToCartLabel", type: "ReactNode / string", required: false, description: "Optional icon and label override for Add to Cart." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Hides outer white background card frame (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductCard props and catalog data",
    description: "Root props, every product and variant field, image object, label, chip, callback payload, and primitive type used by ProductCard. Size, color, and packaging choices resolve to a compatible variant together; attributes with one product-wide value render as fixed labels.",
    typescriptInterface: `// ReactNode/CSSProperties describe presentation props; callbacks are functions, not JSON values.

export type ProductCardProps = ProductCardCallbacks & (
  | { data: ProductCardData | ProductCardData[]; products?: never; isFavorite?: boolean }
  | { data?: never; products: ProductCardData[]; isFavorite?: never }
);
export interface ProductCardCallbacks extends OpsCardPresentationProps {
  labels: ProductCardLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  onFavoriteToggle?: (isFavorite: boolean, data: ProductCardData) => void;
  onRemoveFromCart?: (data: ProductCardData) => void;
  onVariantChange?: (variant: ProductCardVariantData, data: ProductCardData) => void;
  onSizeChange?: (size: string, variant: ProductCardVariantData, data: ProductCardData) => void;
  onColorChange?: (color: string, variant: ProductCardVariantData, data: ProductCardData) => void;
  onPackageQuantityChange?: (packageQuantity: string | number, variant: ProductCardVariantData, data: ProductCardData) => void;
  onProductImageClick?: (image: OpsImageClickPayload, data: ProductCardData, variant?: ProductCardVariantData) => void;
  onAddToCart?: (data: ProductCardData, variant?: ProductCardVariantData) => void;
  onQuantityChange?: (quantity: number, data: ProductCardData, variant?: ProductCardVariantData) => void;
  chips?: readonly OpsChipSpec[];
  addToCartIcon?: ReactNode;
  addToCartLabel?: string;
  renderImageGallery?: (params: { data: ProductCardData; variant?: ProductCardVariantData; images: ProductImage[] }) => ReactNode;
  testId?: string;
}
export interface OpsCardPresentationProps {
  className?: string;
  style?: CSSProperties;
  disabledBgCard?: boolean;
  onClick?: (data: ProductCardData) => void;
  onHover?: (data: ProductCardData) => void;
}

export interface ProductCardData extends RegionFormat {
  id?: string;
  title: string;
  brand?: string;
  category?: string;
  condition?: string;
  imageUrl?: string;
  images?: ProductImage[];
  description?: string;
  sku?: string;
  price?: number;
  compareAtPrice?: number;
  discountPercent?: number;
  currency?: string;
  currencyCountryCode?: string;
  addActionLabel?: string;
  unavailableLabel?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  badge?: string;
  promoChip?: { label: string; color: string };
  packGroupLabel?: string;
  specs?: Record<string, string | number>;
  variants?: ProductCardVariantData[];
  testId?: string;
}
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
  unavailableLabel?: string;
  itemsAvailable?: number | null;
  availableQuantity?: number | null;
  testId?: string;
}
export interface RegionFormat { locale?: string; timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code"; }
export interface ProductImage { src: string; alt?: string; }
export interface OpsImageClickPayload { key: string; label: string; url: string; index: number; }
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: "slate" | "blue" | "teal" | "green" | "amber" | "orange" | "purple" | "rose"; variant?: "filled" | "outlined"; }
export interface ProductCardLabels {
  carouselRoleDescription: string; addToFavoritesTemplate: string; removeFromFavoritesTemplate: string;
  selectedVariantLabel: string; variantLabel: string; optionTemplate: string; currencyRegionTemplate: string;
  discountTemplate: string; colorLabel: string; chooseColorTemplate: string; selectColorTemplate: string;
  colorUnavailableTemplate: string; selectionUnavailableTemplate: string; unavailableTemplate: string;
  sizeLabel: string; chooseSizeTemplate: string; selectSizeTemplate: string; packageQuantityLabel: string;
  choosePackageTemplate: string; selectPackageTemplate: string; chooseVariantTemplate: string;
  removeFromCartTemplate: string; removeLabel: string; viewProductTemplate: string; discountAriaTemplate: string;
  productSpecificationsLabel: string; specificationValueTemplate: string; skuLabel: string; quantityLabel: string;
  decreaseQuantityTemplate: string; increaseQuantityTemplate: string; productQuantityTemplate: string;
  addToCartTemplate: string; addActionLabel: string; unavailableLabel: string;
}
export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string; noImagesMessage: string;
  imageUnavailableTemplate: string; productImagesAriaTemplate: string; openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string; previousImageAriaLabel: string; nextImageAriaLabel: string;
  thumbnailsAriaLabel: string; chooseImageAriaLabel: string; showImageAriaTemplate: string;
  imageAltTemplate: string; imageCountTemplate: string; imageCollectionCountTemplate: string;
  openGalleryLabel: string; openImageAriaTemplate: string; viewFullGalleryLabel: string;
  additionalImageTemplate: string; imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string; variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string;
}
export interface OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; modalTabsAriaLabel: string;
  previousImageAriaLabel: string; nextImageAriaLabel: string; chooseImageAriaLabel: string;
  showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string;
  additionalImageTemplate: string; photoTemplate: string; fallbackTabLabel: string;
  fallbackTabInitial: string; closeModalLabel: string; imageTypeLabels: Readonly<Record<string, string>>;
  variantInspectorTitle: string; variantInspectorSubtitleTemplate: string; emptyVariantsMessage: string;
  unprovidedAttributeLabel: string; singleUnitPackageLabel: string; packageQuantityTemplate: string;
  colorSelectorLabel: string; sizeSelectorLabel: string; packagingSelectorLabel: string;
  selectPlaceholder: string; noSearchResultsTemplate: string; optionCountTemplate: string;
  availableLabel: string; noMatchLabel: string; packageUnitBadgeTemplate: string;
  packageSearchTemplate: string; colorSearchTemplate: string; sizeSearchTemplate: string;
  skuSearchPlaceholder: string; clearSkuSearchAriaLabel: string; noPhotographyTemplate: string;
}
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }
export type CSSProperties = Readonly<Record<string, string | number | boolean | undefined>>;`,
  },
};
