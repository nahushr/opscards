import type { ComponentDoc } from "../../../types";

export const productAllocationQueueApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-allocation-queue",
  name: "ProductAllocationQueue",
  description: "Searchable fulfillment product queue extending OpsBaseComponentProps with local/server filtering, compact product identity, and placement progress.",
  tags: ["Fulfillment", "Product Search", "Allocation", "Placement Progress"],
  props: [
    { name: "items / fetchItems", type: "readonly ProductAllocationQueueItem[] / async loader", required: false, description: "Static product lines or async server-side loader called on mount and on explicit search submission." },
    { name: "initialLimit", type: "number", required: false, default: "25", description: "Number of products requested from fetchItems initially and per search." },
    { name: "selectedProductId / defaultSelectedProductId / onSelectProduct", type: "string | number / callback", required: false, description: "Controlled or uncontrolled active selection and row-click handler." },
    { name: "searchValue / onSearchChange / onSearchSubmit / filterMode", type: "string / callbacks / 'local' | 'server'", required: false, description: "Controlled search input and filtering mode. onSearchChange tracks typing; onSearchSubmit runs only after Enter or the Search button." },
    { name: "iconOnlySearchButton", type: "boolean", required: false, default: "false", description: "Uses a compact icon-only search submit button with an accessible label." },
    { name: "loading", type: "boolean", required: false, default: "false", description: "Shows a progress indicator inside the product list while server results load." },
    { name: "labels", type: "ProductAllocationQueueLabels", required: true, description: "Required queue copy for headings, results, selection, and placement state." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, description: "Optional gallery labels forwarded to each row." },
    { name: "maxListHeight", type: "number | string", required: false, default: "520", description: "Maximum height of the scrollable product list." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional custom header chips." },
    { name: "rootRef", type: "Ref<HTMLElement>", required: false, description: "Ref attached to the outer queue container." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-allocation-queue"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductAllocationQueue props and item data",
    description: "Complete root props, loader query/result, product summary, variant image data, location stock, progress values, labels, and primitive fields.",
    typescriptInterface: `export interface ProductAllocationQueueProps extends OpsBaseComponentProps {
  items?: readonly ProductAllocationQueueItem[];
  fetchItems?: (params: ProductAllocationQueueFetchParams) => Promise<ProductAllocationQueueFetchResult>;
  initialLimit?: number;
  defaultSelectedProductId?: string | number;
  onSelectProduct?: (item: ProductAllocationQueueItem) => void;
  imageGalleryLabels?: ProductImageGalleryLabels;
  rootRef?: Ref<HTMLElement>;
  selectedProductId?: string | number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
  iconOnlySearchButton?: boolean;
  filterMode?: "local" | "server";
  loading?: boolean;
  labels: ProductAllocationQueueLabels;
  maxListHeight?: number | string;
  chips?: readonly OpsChipSpec[];
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export interface ProductAllocationQueueFetchParams { query: string; limit: number; offset?: number; }
export type ProductAllocationQueueFetchResult = readonly ProductAllocationQueueItem[] | { items: readonly ProductAllocationQueueItem[]; total?: number; };
export interface ProductAllocationQueueItem {
  id: string | number; product: CatalogItemSummary; quantity: number; placedQuantity?: number; packageCount?: number;
}
export interface CatalogItemSummary {
  productId?: number; title?: string | null; brand?: string | null; sku?: string | null; category?: string | null;
  categories?: readonly string[]; sizeLabel?: string | null; colorLabel?: string | null; color?: string | null;
  packagingLabel?: string | null; packageType?: string | null; variantLabel?: string | null;
  images?: OpsGalleryImageSource; imageVariants?: readonly OpsGalleryVariantBase[]; chips?: readonly OpsChipSpec[];
}
export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly (OpsGalleryImageInput | string)[];
export interface OpsGalleryImageInput { src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string; }
export interface OpsGalleryVariantBase extends Partial<CatalogVariantCore> {
  id: string | number; label: string; dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  pickupLocations?: Array<OpsStockLocationEntry>; previewUrl?: string; image?: string; images?: OpsGalleryImageSource;
  fallbackLabel?: string; [additionalVariantField: string]: JsonValue;
}
export interface OpsStockLocationEntry {
  pickupLocationId?: number; id?: string | number; locationName?: string; name?: string; quantity?: number;
  availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string;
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
export interface ProductAllocationQueueLabels {
  queueAriaLabel: string; title: string; searchPlaceholder: string; searchAriaLabel: string; searchButton: string; loadingAriaLabel: string;
  loadingText: string; updatingResults: string; noServerResults: string; noSearchMatches: string; noProducts: string;
  placedStatus: string; partialStatus: string; needsReviewStatus: string; packageSingular: string; packagePlural: string;
  singlePackageTemplate: string; multiplePackagesTemplate: string; placementTemplate: string; resultsTemplate: string;
  matchingTemplate: string; productsTemplate: string; showMoreProducts?: string; loadingMoreProducts?: string;
}
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: GridChipTone; variant?: "soft" | "outlined" | "solid"; }
export type GridChipTone = "primary" | "info" | "success" | "warning" | "error" | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate" | "blue" | "green" | "amber" | "rose";
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }`,
  },
};
