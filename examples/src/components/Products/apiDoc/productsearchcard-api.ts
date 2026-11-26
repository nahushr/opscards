import type { ComponentDoc } from "../../../types";

export const productSearchCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-search-card",
  name: "ProductSearchCard",
  description: "Enterprise catalog search card with typeahead suggestions, paged server-side results, side-by-side product cards, and dynamic variant dropdown controls.",
  tags: ["Search", "Server-Side", "Autocomplete", "Typeahead", "Product Catalog"],
  props: [
    { name: "searchApi", type: "(query: string, options?: { page: number; limit: number }) => Promise<{ products: ProductPickerProduct[]; total?: number; serverTimeMs?: number }>", required: false, description: "Async paged search function requesting page 1 on search and subsequent pages on Show more." },
    { name: "suggestionsApi", type: "(query: string) => Promise<ProductSuggestionsResponse | string[]>", required: false, description: "Instant typeahead suggestions API for autocomplete popover." },
    { name: "variant", type: '"card" | "bar"', required: false, default: '"bar"', description: "Full operational card with results area or inline search bar." },
    { name: "products", type: "ProductPickerProduct[]", required: false, description: "Preloaded products shown before a search is executed." },
    { name: "onSearch", type: "(query: string) => void | Promise<void>", required: false, description: "Callback fired on Enter, Search button, or suggestion click." },
    { name: "onClear", type: "() => void", required: false, description: "Callback fired when clearing the query." },
    { name: "placeholder", type: "string", required: false, description: "Search input placeholder text." },
    { name: "resultsCount / totalCount / pageSize", type: "number / number / number", required: false, description: "Result summary counts and page size." },
    { name: "onAddProduct", type: "(product: ProductPickerProduct, variantId?: number, quantity?: number, price?: number) => void", required: false, description: "Callback fired when clicking Add to order on any matching card." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Logs search, suggestion selection, clear, and add-product interactions." },
  ],
  dataSchema: {
    name: "ProductSearchCard API & Query Contract",
    description: "Server-side search & autocomplete request/response shapes for ProductSearchCard.",
    typescriptInterface: `export interface ProductSearchCardProps {
  searchApi?: (query: string, options?: { page: number; limit: number }) => Promise<{ products: ProductPickerProduct[]; total?: number; serverTimeMs?: number }>;
  suggestionsApi?: (query: string) => Promise<ProductSuggestionsResponse | string[]>;
  variant?: "card" | "bar";
  products?: ProductPickerProduct[];
  pageSize?: number;
  resultsCount?: number;
  totalCount?: number;
  placeholder?: string;
  onSearch?: (query: string) => void | Promise<void>;
  onClear?: () => void;
  onAddProduct?: (product: ProductPickerProduct, variantId?: number, quantity?: number, price?: number) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "searchApi", type: "function", required: false, description: "Returns paginated matching ProductPickerProduct items and total count." },
      { name: "suggestionsApi", type: "function", required: false, description: "Returns query strings, matching product snippets, and categories." },
      { name: "onAddProduct", type: "function", required: false, description: "Adds a selected product variant, quantity, and price to the active workflow." },
    ],
  },
};
