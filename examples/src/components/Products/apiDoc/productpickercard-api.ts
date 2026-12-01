import type { ComponentDoc } from "../../../types";

export const productPickerCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-picker-card",
  name: "ProductPickerCard",
  description: "Compact select-and-add card with variant, color, size, and packaging type dropdown selectors; accepts single products or arrays for multi-product grids.",
  tags: ["Selection", "Picker", "PO Builder", "Packaging Dropdown"],
  props: [
    { name: "product", type: "ProductPickerProduct", required: false, description: "Single product record with variants and stock levels." },
    { name: "products / items", type: "readonly ProductPickerProduct[]", required: false, description: "Array of products rendered as multiple picker cards in a responsive grid." },
    { name: "labels", type: "Partial<ProductPickerCardLabels>", required: false, description: "Visible labels for packaging dropdown, stock badges, variant controls, quantity, price, and add actions." },
    { name: "selectedProductLines", type: "Array<{ productId: number; productVariantId?: number }>", required: false, description: "List of currently selected product/variant lines." },
    { name: "onAdd", type: "(productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void", required: true, description: "Callback when a variant and packaging configuration are added." },
    { name: "onPackagingChange", type: "(packagingType: string, productId: number, variantId?: number) => void", required: false, description: "Fires when the user selects a packaging type from the dropdown." },
    { name: "renderImage", type: "(params: { variant; images }) => ReactNode", required: false, description: "Optional host-rendered image gallery for the selected variant." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to child labels, images, inputs, and action buttons for Playwright testing." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductPickerCardProps {
  product?: ProductPickerProduct;
  products?: readonly ProductPickerProduct[];
  items?: readonly ProductPickerProduct[];
  labels?: Partial<ProductPickerCardLabels>;
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
  onAdd: (productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void;
  onPackagingChange?: (packagingType: string, productId: number, variantId?: number) => void;
  renderImage?: (params: { variant: { id: number; label: string }; images: Array<{ url: string; label: string }> }) => ReactNode;
  className?: string;
  testId?: string;
}

export interface ProductPickerProduct extends RegionFormat {
  productId: number;
  title: string;
  currency: string;
  sku?: string;
  brand?: string;
  condition?: string;
  colorLabel?: string;
  color?: string;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  variants: ProductPickerVariant[];
  testId?: string;
}

export interface ProductPickerCardLabels {
  imageGalleryLabels: ProductImageGalleryLabels;
  variantImageLabels: Record<ProductPickerVariantImageField, string>;
  variantLabelTemplate: string;
  outOfStock: string;
  onlyCountLeftTemplate: string;
  inStock: string;
  stockUnavailable: string;
  availableTemplate: string;
  sku: string;
  model: string;
  availability: string;
  productImageFallback: string;
  percentOffTemplate: string;
  amountOffTemplate: string;
  sizing: string;
  color?: string;
  packaging?: string;
  unspecifiedOption?: string;
  variantSelectorAriaTemplate: string;
  quantityAndPricing: string;
  quantity: string;
  decreaseQuantity: string;
  increaseQuantity: string;
  pricePerUnit: string;
  lineTotal: string;
  productQuantityAriaTemplate: string;
  productPriceAriaTemplate: string;
  addedToOrder: string;
  addToOrder: string;
}

export interface RegionFormat {
  locale?: string;
  timeZone?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
}

export interface ProductPickerPackagingOption {
  value: string;
  label: string;
}

export interface ProductPickerVariant extends RegionFormat {
  productVariantId: number;
  sku?: string;
  sizeLabel?: string;
  colorLabel?: string;
  packageType?: string;
  packagingLabel?: string;
  color?: string;
  availableQuantity?: number;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  images?: Record<string, string>;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
  testId?: string;
}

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
}

export type ProductPickerVariantImageField =
  | "main"
  | "top"
  | "bottom"
  | "front"
  | "back"
  | "right"
  | "left"
  | "details"
  | "defect"
  | "additional1"
  | "additional2"
  | "additional3";
 \`en-GB\`). */
  locale?: string;
  /** IANA time zone used for dates (for example \`Europe/London\`). */
  timeZone?: string;
  /** Optional currency style. Use \`code\` to distinguish currencies that share a symbol. */
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
}

export interface ProductPickerPackagingOption {
  value: string;
  label: string;
}

export interface ProductPickerVariant extends RegionFormat {
  productVariantId: number;
  sku?: string;
  sizeLabel?: string;
  colorLabel?: string;
  packageType?: string;
  packagingLabel?: string;
  color?: string;
  availableQuantity?: number;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  images?: Record<string, string>;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
  testId?: string;
}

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
}

export type ProductPickerVariantImageField =
  | "main"
  | "top"
  | "bottom"
  | "front"
  | "back"
  | "right"
  | "left"
  | "details"
  | "defect"
  | "additional1"
  | "additional2"
  | "additional3";

export type ProductItemCurrencyOptions = Record<string, unknown>;`,
  },
};
