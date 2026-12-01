import type { ComponentDoc } from "../../../types";

export const productSearchCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-search-card",
  name: "ProductSearchCard",
  description: "Enterprise catalog search card with typeahead suggestions, paged server-side results, side-by-side product cards, and dynamic variant dropdown controls.",
  tags: ["Search", "Server-Side", "Autocomplete", "Typeahead", "Product Catalog"],
  props: [
    { name: "searchApi", type: "(query: string, options?: ProductSearchRequestOptions) => Promise<{ products: ProductPickerProduct[]; total?: number; serverTimeMs?: number } | ProductPickerProduct[]>", required: false, description: "Async paged search function. Automatically fetches page 1 with pageSize on mount when products is omitted, and subsequent pages on Show more." },
    { name: "suggestionsApi", type: "(query: string) => Promise<ProductSuggestionsResponse | string[]>", required: false, description: "Instant typeahead suggestions API for autocomplete popover." },
    { name: "variant", type: '"card" | "bar"', required: false, default: '"bar"', description: "Full operational card with results area or inline search bar." },
    { name: "products", type: "ProductPickerProduct[]", required: false, description: "Preloaded products shown before a search is executed." },
    { name: "query / defaultQuery", type: "string / string", required: false, description: "Controlled search query or uncontrolled initial query." },
    { name: "onSearch", type: "(query: string) => void | Promise<void>", required: false, description: "Callback fired on Enter, Search button, or suggestion click." },
    { name: "onClear", type: "() => void", required: false, description: "Callback fired when clearing the query." },
    { name: "labels", type: "Partial<ProductSearchCardLabels>", required: false, description: "Optional label and template overrides." },
    { name: "placeholder", type: "string", required: false, description: "Search input placeholder text." },
    { name: "resultsCount / totalCount / pageSize", type: "number / number / number", required: false, default: "pageSize = 12", description: "Result summary counts and number of products loaded per page." },
    { name: "loading / disabled / autoFocus", type: "boolean", required: false, description: "Loading state override, disabled state, and input auto-focus on mount." },
    { name: "renderResults", type: "(products: ProductPickerProduct[]) => ReactNode", required: false, description: "Optional custom renderer for the results grid." },
    { name: "onAddProduct", type: "(product: ProductPickerProduct, variantId?: number, quantity?: number, price?: number) => void", required: false, description: "Callback fired when clicking Add to order on any matching card." },
    { name: "selectedProductLines", type: "Array<{ productId: number; productVariantId?: number }>", required: false, description: "Currently selected product/variant lines." },
    { name: "className", type: "string", required: false, description: "Optional CSS class applied to the root card or bar." },
    { name: "testId", type: "string", required: false, default: '"product-search-card"', description: "Root test id forwarded to child input, clear, search button, suggestions, results space, reset, show more, and picker cards." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductSearchCardProps {
  query?: string;
  defaultQuery?: string;
  searchApi?: (query: string, options?: ProductSearchRequestOptions) => Promise<{ products: ProductPickerProduct[]; total?: number; serverTimeMs?: number } | ProductPickerProduct[]>;
  suggestionsApi?: (query: string) => Promise<ProductSuggestionsResponse | string[]>;
  products?: ProductPickerProduct[];
  renderResults?: (products: ProductPickerProduct[]) => ReactNode;
  onClear?: () => void;
  labels?: Partial<ProductSearchCardLabels>;
  placeholder?: string;
  resultsCount?: number;
  totalCount?: number;
  pageSize?: number;
  loading?: boolean;
  disabled?: boolean;
  variant?: "card" | "bar";
  autoFocus?: boolean;
  className?: string;
  testId?: string;
  onSearch?: (query: string) => void | Promise<void>;
  onAddProduct?: (product: ProductPickerProduct, variantId?: number, quantity?: number, price?: number) => void;
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
}

export interface ProductSearchRequestOptions {
  page: number;
  limit: number;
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
  packagingType?: string;
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  images?: Array<{ url: string; label: string }>;
  variants: ProductPickerVariant[];
  testId?: string;
}

export interface ProductPickerVariant extends RegionFormat {
  productVariantId: number;
  sku?: string;
  sizeLabel?: string;
  colorLabel?: string;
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

export interface ProductSuggestionsResponse {
  query: string;
  queries: string[];
  products: ProductSuggestionItem[];
  categories: string[];
}

export interface ProductSuggestionItem {
  productId: number;
  title: string;
  brand?: string;
  price?: number;
  currency?: string;
  thumbnail?: string;
  category?: string;
}

export type ProductItemCurrencyOptions = Record<string, unknown>;`,
  },
};
