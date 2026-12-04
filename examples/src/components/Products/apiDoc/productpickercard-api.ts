import type { ComponentDoc } from "../../../types";

export const productPickerCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-picker-card",
  name: "ProductPickerCard",
  description: "Compact select-and-add card extending OpsBaseComponentProps with cascading Size -> Color -> Packaging selectors driven directly by variant combinations.",
  tags: ["Selection", "Picker", "PO Builder", "Variants"],
  props: [
    { name: "product / products / items", type: "ProductPickerProduct | readonly ProductPickerProduct[]", required: false, description: "Single product or array rendered in a responsive picker grid." },
    { name: "labels", type: "Partial<ProductPickerCardLabels>", required: false, description: "Labels for stock badges, Size/Color/Packaging selectors, quantity, price, and add actions." },
    { name: "selectedProductLines", type: "Array<{ productId: number; productVariantId?: number }>", required: false, description: "Currently selected product/variant lines." },
    { name: "onAdd", type: "(productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void", required: true, description: "Callback when a variant is added." },
    { name: "onPackagingChange / renderImage", type: "callbacks", required: false, description: "Packaging dropdown change handler and optional custom image gallery renderer." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Hides outer white background card frame (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductPickerCard props and nested product variants",
    description: "Complete root props, product fields, every selectable variant field, variant images, stock locations, packaging options, labels, and primitive value types.",
    typescriptInterface: `export interface ProductPickerCardProps extends OpsBaseComponentProps {
  product?: ProductPickerProduct;
  products?: readonly ProductPickerProduct[];
  items?: readonly ProductPickerProduct[];
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  labels?: Partial<ProductPickerCardLabels>;
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
  onAdd: (productId: number, variantId?: number, quantity?: number, pricePerUnit?: number, packagingType?: string) => void;
  onPackagingChange?: (packagingType: string, productId: number, variantId?: number) => void;
  renderImage?: (params: { variant: { id: number; label: string }; images: Array<{ url: string; label: string }> }) => ReactNode;
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export interface ProductPickerProduct extends Partial<CatalogVariantCoreWithoutCurrency> {
  productId: number; title: string; currency: string; brand?: string; packagingType?: string;
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  images?: Array<{ url: string; label: string }>;
  variants: ProductPickerVariant[]; testId?: string;
}
export interface ProductPickerVariant extends Partial<CatalogVariantCore> {
  productVariantId: number;
  images?: Record<string, string>;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
  testId?: string;
}
export interface ProductPickerPackagingOption { value: string; label: string; }
export interface CatalogVariantCoreWithoutCurrency extends Omit<CatalogVariantCore, "currency"> {}
export interface CatalogVariantCore {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number; isDiscountPercent?: boolean;
  currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean; minorUnits?: number; currencyOptions?: CurrencyOption[]; locale?: string; timeZone?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code"; sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string;
  material?: string; length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean;
  packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string; packageLength?: number;
  packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number; availableQuantity?: number; availableStock?: number;
  totalAvailableStock?: number | null; minOrderQuantity?: number; maxOrderQuantity?: number; countryOfManufacture?: string;
  dateOfManufacture?: string; expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string;
  isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean; descriptionHtml?: string | null;
  modificationHtml?: string | null; notes?: string | null; warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number;
}
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export interface ProductPickerCardLabels {
  imageGalleryLabels?: ProductImageGalleryLabels;
  variantImageLabels: Record<"main" | "top" | "bottom" | "front" | "back" | "right" | "left" | "details" | "defect" | "additional1" | "additional2" | "additional3", string>;
  variantLabelTemplate: string; outOfStock: string; onlyCountLeftTemplate: string; inStock: string; stockUnavailable: string;
  availableTemplate: string; sku: string; model: string; availability: string; productImageFallback: string; percentOffTemplate: string;
  amountOffTemplate: string; sizing: string; color?: string; packaging?: string; unspecifiedOption?: string;
  variantSelectorAriaTemplate: string; quantityAndPricing: string; quantity: string; decreaseQuantity: string; increaseQuantity: string;
  pricePerUnit: string; lineTotal: string; productQuantityAriaTemplate: string; productPriceAriaTemplate: string;
  addedToOrder: string; addToOrder: string;
}
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }`,
  },
};
