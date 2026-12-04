import type { ComponentDoc } from "../../../types";

export const productVariantGridDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-variant-grid-details",
  name: "ProductVariantGridDetails",
  description: "Variant detail rows extending OpsBaseComponentProps with product specifications, pricing, availability, and scrollable location inventory.",
  tags: ["Variant Table", "Dimensions", "Pricing Matrix"],
  props: [
    { name: "productItemLabels / locationLabels", type: "GridProductItemCellLabels / ProductStockLocationListLabels", required: true, description: "Labels for variant specification rows and inventory locations." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the location-scoped Products and Packages modal opened from inventory count chips." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional gallery/modal copy for variant thumbnails." },
    { name: "variants / productId / product", type: "ProductVariantGridInfo[] / number / ProductData", required: false, description: "Flat variants array (preferred) or legacy product wrapper." },
    { name: "pickupLocationId", type: "number", required: false, description: "Location ID used to show location-specific availability." },
    { name: "showZeroWhenUnmapped / bleedLeft / quantityVisible / quantityEditable", type: "boolean", required: false, description: "Display, alignment, and stock editing options." },
    { name: "columnVisibilityModel", type: "Record<string, boolean>", required: false, description: "Column visibility overrides." },
    { name: "variantModalType", type: '"picker" | "tabs" | "auto"', required: false, default: '"picker"', description: "Modal style when clicking variant thumbnails." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional custom pills rendered above the variant rows." },
    { name: "getQuantity / onQuantityChange", type: "callbacks", required: false, description: "Controlled stock quantity getter and change handler." },
    { name: "formatDate / getConditionColor / getConditionLabel", type: "callbacks", required: false, description: "Date and condition formatting overrides." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-variant-grid-details"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductVariantGridDetails props and variant rows",
    description: "Complete root props with every nested variant field, location record, quantity map, display-label field, chip value, and primitive type.",
    typescriptInterface: `export interface ProductVariantGridDetailsProps extends OpsBaseComponentProps {
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  imageGalleryLabels?: ProductImageGalleryLabels;
  productId?: number; product?: ProductData; variants?: ProductVariantGridInfo[]; pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean; bleedLeft?: boolean; quantityVisible?: boolean; quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>; variantModalType?: "tabs" | "picker" | "auto";
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string; chips?: readonly OpsChipSpec[];
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export interface ProductData {
  productId?: number;
  product?: { productId?: number; variants?: ProductVariantGridInfo[] };
  variants?: ProductVariantGridInfo[];
}
export interface ProductVariantGridInfo extends Partial<CatalogVariantCore> {
  productVariantId?: number; productId?: number; descriptionHtml?: string; notes?: string; modificationHtml?: string;
  images?: OpsGalleryImageSource; pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: GridProductItemLocation[]; testId?: string;
}
export interface GridProductItemLocation {
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  pickupLocationId?: number; addressNickName?: string; locationName?: string; availableStock?: number; packageQuantity?: number | null;
}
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
export interface GridProductItemCellLabels {
  emptyValue: string; defaultCurrency: string; dateLocale?: string; variantTemplate: string; skuTemplate: string; skuLabel: string; upcLabel: string;
  dimensionsTemplate: string; dimensionsUnit: string; weightTemplate: string; weightUnit: string; hsCodeLabel: string; hazardousLabel: string;
  alcoholLabel: string; modifiedLabel: string; standardConditionLabel: string; pricingTitle: string; discountPercentTemplate: string;
  discountAmountTemplate: string; availabilityTitle: string; availableLabel: string; expiryLabel: string; stockTitle: string;
  notStockedPlaceholder: string; unitSingular: string; unitPlural: string; quantityTemplate: string; locationNameTemplate: string;
  imageFallbackInitial: string; conditionLabels: Readonly<Record<string, string>>;
}
export interface ProductStockLocationListLabels {
  title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string;
  packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string;
  unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string; summarySeparator: string;
  inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string; productCountAtLocationAriaLabel: string;
  unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string;
}
export interface OpsStockLocationEntry {
  pickupLocationId?: number; id?: string | number; locationName?: string; name?: string; quantity?: number;
  availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string;
}
export type ProductBadgeColor = "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" | "slate" | "purple";
export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly ({ src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string } | string)[];
export type ProductImageGalleryLabels = Record<string, string | Readonly<Record<string, string>>>;
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: GridChipTone; variant?: "soft" | "outlined" | "solid"; }
export type GridChipTone = "primary" | "info" | "success" | "warning" | "error" | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate" | "blue" | "green" | "amber" | "rose";
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }`,
  },
};
