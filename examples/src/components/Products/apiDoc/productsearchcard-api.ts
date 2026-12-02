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
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-search-card"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, OpsSearchRequestOptions, CatalogSuggestionsResponse, ProductPickerProduct

export interface ProductSearchCardProps extends OpsBaseComponentProps {
  query?: string;
  defaultQuery?: string;
  onSearch?: (query: string) => void | Promise<void>;
  searchApi?: (
    query: string,
    options?: Pick<OpsSearchRequestOptions, "page" | "limit">,
  ) => Promise<{ products: ProductPickerProduct[]; total?: number; serverTimeMs?: number } | ProductPickerProduct[]>;
  suggestionsApi?: (query: string) => Promise<CatalogSuggestionsResponse | string[]>;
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
  onAddProduct?: (product: ProductPickerProduct, variantId?: number, quantity?: number, price?: number) => void;
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
}`,
  },
};
