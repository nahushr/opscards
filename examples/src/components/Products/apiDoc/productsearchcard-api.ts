import type { ComponentDoc } from "../../../types";

export const productSearchCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-search-card",
  name: "ProductSearchCard",
  description: "Enterprise catalog search card extending OpsBaseComponentProps with typeahead suggestions, paged server-side results, and ProductPickerCard integration.",
  tags: ["Search", "Server-Side", "Autocomplete", "Typeahead", "Product Catalog"],
  props: [
    { name: "searchApi / suggestionsApi", type: "async search & autocomplete callbacks", required: false, description: "Paged search callback and instant typeahead suggestion loader." },
    { name: "variant", type: '"card" | "bar"', required: false, default: '"bar"', description: "Full card with results container or compact search bar." },
    { name: "products / renderResults", type: "ProductPickerProduct[] / custom renderer", required: false, description: "Preloaded products or custom results renderer." },
    { name: "query / defaultQuery / placeholder", type: "string", required: false, description: "Controlled/uncontrolled search input state and placeholder." },
    { name: "onSearch / onClear", type: "callbacks", required: false, description: "Search execution and clear callbacks." },
    { name: "labels", type: "Partial<ProductSearchCardLabels>", required: false, description: "Optional label and template overrides." },
    { name: "resultsCount / totalCount / pageSize", type: "number", required: false, default: "pageSize = 12", description: "Result summary counts and page size." },
    { name: "loading / disabled / autoFocus", type: "boolean", required: false, description: "Loading state, disabled flag, and mount auto-focus." },
    { name: "onAddProduct / selectedProductLines", type: "callback / selected lines", required: false, description: "Forwarded to ProductPickerCard results." },
    { name: "packagingOptions", type: "ProductPickerPackagingOption[]", required: false, description: "Package choices loaded by the host and shared with search results." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-search-card"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductSearchCard props and search payloads",
    description: "Complete root props plus request parameters, paged search results, typeahead response objects, selected lines, nested picker products, and their primitive fields.",
    typescriptInterface: `export interface ProductSearchCardProps extends OpsBaseComponentProps {
  query?: string; defaultQuery?: string;
  onSearch?: (query: string) => void | Promise<void>;
  searchApi?: (query: string, options?: ProductSearchRequestOptions) => Promise<ProductSearchResult | ProductPickerProduct[]>;
  suggestionsApi?: (query: string) => Promise<ProductSuggestionsResponse | string[]>;
  products?: ProductPickerProduct[];
  renderResults?: (products: ProductPickerProduct[]) => ReactNode;
  onClear?: () => void; labels?: Partial<ProductSearchCardLabels>; placeholder?: string;
  resultsCount?: number; totalCount?: number; pageSize?: number; loading?: boolean; disabled?: boolean;
  variant?: "card" | "bar"; autoFocus?: boolean;
  onAddProduct?: (product: ProductPickerProduct, variantId?: number, quantity?: number, price?: number) => void;
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export interface ProductSearchRequestOptions { page: number; limit: number; }
export interface ProductSearchResult { products: ProductPickerProduct[]; total?: number; serverTimeMs?: number; }
export interface ProductSuggestionsResponse { query: string; queries: string[]; products: ProductSuggestionItem[]; categories: string[]; }
export interface ProductSuggestionItem {
  productId: number; title: string; brand?: string; price?: number; currency?: string; thumbnail?: string; category?: string;
}
export interface ProductSearchCardLabels {
  title: string; subtitle: string; placeholder: string; searchButton: string; clearButton: string;
  searchAriaLabel: string; clearAriaLabel: string; resultsCountTemplate: string; allProductsTemplate: string;
  noResultsTemplate: string; searchHint: string; loadingHeading: string; loadingSubtext: string;
  suggestionsHeading: string; topProductsHeading: string; categoriesHeading: string; resetButton: string;
  showMoreProducts?: string; loadingMoreProducts?: string;
}
export interface ProductPickerProduct extends Partial<Omit<CatalogVariantCore, "currency">> {
  productId: number; title: string; currency: string; brand?: string; packagingType?: string;
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  images?: Array<{ url: string; label: string }>;
  variants: ProductPickerVariant[]; testId?: string;
}
export interface ProductPickerVariant extends Partial<CatalogVariantCore> {
  productVariantId: number; images?: Readonly<Record<string, string>>; isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>; testId?: string;
}
export interface ProductPickerPackagingOption { value: string; label: string; }
export interface CatalogVariantCore {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number; isDiscountPercent?: boolean;
  currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean; minorUnits?: number;
  currencyOptions?: CurrencyOption[]; locale?: string; timeZone?: string;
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
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }`,
  },
};
