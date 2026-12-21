import {
  memo,
  useState,
  useEffect,
  useRef,
  useCallback,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { OpsText } from "../Primitives/typography";
import { OpsPressable, TextFieldInput } from "../Primitives/inputs";
import { CardFrame } from "../Content/shared";
import { ProductPickerCard, type ProductPickerCardProps, type ProductPickerProduct } from "./ProductPickerCard";
import type {
  ProductSearchCardLabels,
  ProductSearchRequestOptions,
  ProductSuggestionItem,
  ProductSuggestionsResponse,
} from "./productTypes";
export type { ProductSearchCardLabels, ProductSearchRequestOptions } from "./productTypes";
import { sampleProductPickerCardLabels } from "../OrderAndShipments/utils/purchaseOrderItemLabels";
import styles from "../../styles/products.module.scss";

export const defaultProductSearchCardLabels: ProductSearchCardLabels = {
  title: "Product Catalog Search",
  subtitle: "Search across warehouse inventory with typeahead autocomplete and server-side filtering.",
  placeholder: "Search by product name, brand, or SKU… (press Enter ↵ or click Search)",
  searchButton: "Search",
  clearButton: "Clear",
  searchAriaLabel: "Search products in catalog",
  clearAriaLabel: "Clear search query",
  resultsCountTemplate: "{count} products found for “{query}”",
  allProductsTemplate: "Showing {count} products",
  noResultsTemplate: "No products match “{query}”. Try another search term.",
  searchHint: "Press Enter ↵ or click Search",
  loadingHeading: "Searching warehouse inventory…",
  loadingSubtext: "Replicating server-side API call (2.0s network response latency)",
  suggestionsHeading: "Matching Searches",
  topProductsHeading: "Products",
  categoriesHeading: "Departments",
  resetButton: "View all products",
  showMoreProducts: "Show more products",
  loadingMoreProducts: "Loading more products…",
};

import type { OpsBaseComponentProps } from "../../models";

export interface ProductSearchCardProps extends OpsBaseComponentProps {
  /** Optional controlled search query */
  query?: string;
  /** Default search query for uncontrolled use */
  defaultQuery?: string;
  /** Callback fired ONLY when user clicks the Search button, presses Enter, or selects an autocomplete suggestion */
  onSearch?: (query: string) => void | Promise<void>;
  /** Async search API function replicating server-side search (e.g. with Axios and 2s delay) */
  searchApi?: (
    query: string,
    options?: ProductSearchRequestOptions,
  ) => Promise<
    | { products: ProductPickerProduct[]; total?: number; serverTimeMs?: number }
    | ProductPickerProduct[]
  >;
  /** Async typeahead autocomplete suggestions API (Amazon / Walmart style) */
  suggestionsApi?: (query: string) => Promise<ProductSuggestionsResponse | string[]>;
  /** Direct product list if caller provides them */
  products?: ProductPickerProduct[];
  /** Custom renderer for the results area */
  renderResults?: (products: ProductPickerProduct[]) => ReactNode;
  /** Callback fired when search is cleared */
  onClear?: () => void;
  /** Optional custom labels */
  labels?: Partial<ProductSearchCardLabels>;
  /** Input placeholder override */
  placeholder?: string;
  /** Count of matching results override */
  resultsCount?: number;
  /** Total count of products in catalog override */
  totalCount?: number;
  /** Number of products loaded at a time when using searchApi. Defaults to 12. */
  pageSize?: number;
  /** Loading state override */
  loading?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /**
   * Display mode:
   * - "card": Renders full card with header, search bar, and product results space.
   * - "bar": Compact bar for embedding in modals, toolbars, or page headers.
   */
  variant?: "card" | "bar";
  /** Auto focus input on mount */
  autoFocus?: boolean;
  /** Callback when user clicks 'Add to order' on a product */
  onAddProduct?: (
    product: ProductPickerProduct,
    variantId?: number,
    quantity?: number,
    price?: number
  ) => void;
  /** Selected product lines in order */
  selectedProductLines?: Array<{ productId: number; productVariantId?: number }>;
  /** Package type choices supplied by the host catalog service. */
  packagingOptions?: ProductPickerCardProps["packagingOptions"];
  /** Hide the outer white card background/border when embedded inside a modal or another card. */
  disabledBgCard?: boolean;
}

export const ProductSearchCard = memo(function ProductSearchCard({
  query,
  defaultQuery = "",
  onSearch,
  searchApi,
  suggestionsApi,
  products: initialProducts,
  renderResults,
  onClear,
  labels: customLabels,
  placeholder,
  resultsCount: controlledResultsCount,
  totalCount: controlledTotalCount,
  pageSize = 12,
  loading: controlledLoading,
  disabled = false,
  variant = "bar",
  autoFocus = false,
  className = "",
  style,
  testId = "product-search-card",
  onAddProduct,
  selectedProductLines,
  packagingOptions,
  disabledBgCard = false,
}: ProductSearchCardProps): JSX.Element {
  const labels: ProductSearchCardLabels = {
    ...defaultProductSearchCardLabels,
    ...customLabels,
  };

  const [draft, setDraft] = useState(query ?? defaultQuery);
  const [activeQuery, setActiveQuery] = useState(query ?? defaultQuery);
  const [internalLoading, setInternalLoading] = useState(false);
  const [displayedProducts, setDisplayedProducts] = useState<ProductPickerProduct[]>(
    initialProducts ?? []
  );
  const [totalCount, setTotalCount] = useState<number | undefined>(controlledTotalCount);
  const [resultsCount, setResultsCount] = useState<number | undefined>(controlledResultsCount);
  const [serverTimeMs, setServerTimeMs] = useState<number | undefined>();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMoreResults, setHasMoreResults] = useState(false);
  const currentPageRef = useRef(1);
  const loadingMoreRef = useRef(false);

  // Autocomplete suggestions state (Amazon / Walmart style)
  const [suggestions, setSuggestions] = useState<ProductSuggestionsResponse | null>(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync external products or query if provided
  useEffect(() => {
    if (query !== undefined) {
      setDraft(query);
      setActiveQuery(query);
    }
  }, [query]);

  useEffect(() => {
    if (initialProducts !== undefined) {
      setDisplayedProducts(initialProducts);
      currentPageRef.current = 1;
      setHasMoreResults(
        controlledTotalCount !== undefined
          ? initialProducts.length < controlledTotalCount
          : initialProducts.length >= pageSize,
      );
    }
  }, [initialProducts, controlledTotalCount, pageSize]);

  useEffect(() => {
    if (controlledResultsCount !== undefined) {
      setResultsCount(controlledResultsCount);
    }
  }, [controlledResultsCount]);

  useEffect(() => {
    if (controlledTotalCount !== undefined) {
      setTotalCount(controlledTotalCount);
    }
  }, [controlledTotalCount]);

  // Auto-fetch initial pageSize products when searchApi is provided without preloaded products
  useEffect(() => {
    if (!searchApi || (initialProducts && initialProducts.length > 0)) return;
    let active = true;
    setInternalLoading(true);
    void Promise.resolve(searchApi(defaultQuery, { page: 1, limit: pageSize }))
      .then((result) => {
        if (!active) return;
        if (Array.isArray(result)) {
          setDisplayedProducts(result);
          setResultsCount(result.length);
          setTotalCount(undefined);
          setHasMoreResults(result.length >= pageSize);
        } else {
          setDisplayedProducts(result.products);
          const total = result.total;
          setResultsCount(total ?? result.products.length);
          setTotalCount(total);
          setHasMoreResults(
            total !== undefined
              ? result.products.length < total
              : result.products.length >= pageSize,
          );
        }
        currentPageRef.current = 1;
      })
      .finally(() => {
        if (active) setInternalLoading(false);
      });
    return () => {
      active = false;
    };
  }, [defaultQuery, initialProducts, pageSize, searchApi]);

  // Click outside listener to close autocomplete suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch suggestions as user types (debounced 150ms for smooth performance)
  useEffect(() => {
    const trimmed = draft.trim();
    if (!trimmed || trimmed.length < 1 || (activeQuery && trimmed === activeQuery)) {
      setSuggestions(null);
      setSuggestionsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      if (suggestionsApi) {
        try {
          const res = await suggestionsApi(trimmed);
          if (Array.isArray(res)) {
            setSuggestions({
              query: trimmed,
              queries: res,
              products: [],
              categories: [],
            });
          } else {
            setSuggestions(res);
          }
          setSuggestionsOpen(true);
        } catch {
          // ignore error
        }
      } else {
        // Built-in suggestions generator from displayed products
        const matches = (initialProducts ?? displayedProducts).filter((p) =>
          p.title.toLowerCase().includes(trimmed.toLowerCase())
        );
        const queryMatches = Array.from(
          new Set(matches.map((p) => p.title))
        ).slice(0, 5);

        const prodMatches: ProductSuggestionItem[] = matches.slice(0, 3).map((p) => ({
          productId: p.productId,
          title: p.title,
          brand: p.brand,
          price: p.price,
          currency: p.currency,
          thumbnail: p.images?.[0]?.url,
        }));

        setSuggestions({
          query: trimmed,
          queries: queryMatches,
          products: prodMatches,
          categories: [],
        });
        setSuggestionsOpen(queryMatches.length > 0 || prodMatches.length > 0);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [draft, suggestionsApi, initialProducts, displayedProducts]);

  const isLoading = controlledLoading ?? internalLoading;

  const executeSearch = useCallback(
    async (targetQuery?: string): Promise<void> => {
      const q = (targetQuery ?? draft).trim();
      setActiveQuery(q);
      setSuggestionsOpen(false);
      inputRef.current?.blur();

      if (searchApi) {
        setInternalLoading(true);
        currentPageRef.current = 1;
        try {
          const result = await searchApi(q, { page: 1, limit: pageSize });
          if (Array.isArray(result)) {
            setDisplayedProducts(result);
            setResultsCount(result.length);
            setTotalCount(undefined);
            setHasMoreResults(result.length >= pageSize);
          } else {
            setDisplayedProducts(result.products);
            setResultsCount(result.total ?? result.products.length);
            setTotalCount(result.total);
            setHasMoreResults(
              result.total !== undefined
                ? result.products.length < result.total
                : result.products.length >= pageSize,
            );
            if (result.serverTimeMs) {
              setServerTimeMs(result.serverTimeMs);
            }
          }
        } finally {
          setInternalLoading(false);
        }
      } else if (onSearch) {
        setInternalLoading(true);
        try {
          await onSearch(q);
        } finally {
          setInternalLoading(false);
        }
      }
    },
    [draft, pageSize, searchApi, onSearch]
  );

  const handleLoadMore = useCallback(async (): Promise<void> => {
    if (!searchApi || loadingMoreRef.current || isLoading) return;

    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    const nextPage = currentPageRef.current + 1;
    try {
      const result = await searchApi(activeQuery, { page: nextPage, limit: pageSize });
      const nextPageProducts = Array.isArray(result) ? result : result.products;
      const existingIds = new Set(displayedProducts.map((product) => product.productId));
      const uniqueProducts = nextPageProducts.filter((product) => !existingIds.has(product.productId));
      const mergedProducts = [...displayedProducts, ...uniqueProducts];

      setDisplayedProducts(mergedProducts);
      setResultsCount(Array.isArray(result) ? mergedProducts.length : result.total ?? mergedProducts.length);
      setTotalCount(Array.isArray(result) ? undefined : result.total);
      setHasMoreResults(
        uniqueProducts.length > 0 &&
          (Array.isArray(result)
            ? nextPageProducts.length >= pageSize
            : result.total !== undefined
              ? mergedProducts.length < result.total
              : nextPageProducts.length >= pageSize),
      );
      if (!Array.isArray(result) && result.serverTimeMs) {
        setServerTimeMs(result.serverTimeMs);
      }
      currentPageRef.current = nextPage;
    } catch {
      // Keep the current results and page cursor so the user can retry.
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [activeQuery, displayedProducts, isLoading, pageSize, searchApi]);

  const handleClear = (): void => {
    setDraft("");
    setActiveQuery("");
    setSuggestions(null);
    setSuggestionsOpen(false);
    setServerTimeMs(undefined);
    onClear?.();
    if (searchApi) {
      executeSearch("");
    } else if (onSearch) {
      onSearch("");
    }
    inputRef.current?.focus();
  };

  const handleSelectSuggestion = (selectedText: string): void => {
    setDraft(selectedText);
    executeSearch(selectedText);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      executeSearch();
    } else if (event.key === "Escape") {
      event.preventDefault();
      if (suggestionsOpen) {
        setSuggestionsOpen(false);
      } else {
        handleClear();
      }
    } else if (event.key === "ArrowDown") {
      if (suggestionsOpen && suggestions) {
        event.preventDefault();
        const totalItems =
          suggestions.queries.length +
          suggestions.products.length +
          suggestions.categories.length;
        setHighlightedIndex((prev) => (prev + 1) % Math.max(1, totalItems));
      }
    } else if (event.key === "ArrowUp") {
      if (suggestionsOpen && suggestions) {
        event.preventDefault();
        const totalItems =
          suggestions.queries.length +
          suggestions.products.length +
          suggestions.categories.length;
        setHighlightedIndex((prev) => (prev - 1 + totalItems) % Math.max(1, totalItems));
      }
    }
  };

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    executeSearch();
  };

  const canLoadMore = Boolean(
    searchApi &&
      displayedProducts.length > 0 &&
      (totalCount !== undefined ? displayedProducts.length < totalCount : hasMoreResults),
  );

  const searchBarContent = (
    <div
      ref={containerRef}
      className={`${styles.productSearchRoot} ${className}`.trim()}
      data-test-id={variant === "bar" ? testId : `${testId}-bar`}
      data-testid={variant === "bar" ? testId : `${testId}-bar`}
    >
      <form className={styles.searchBar} onSubmit={handleSubmit} role="search" data-test-id={`${testId}-form`} data-testid={`${testId}-form`}>
        <div className={styles.inputWrapper}>
          <span className={styles.searchIcon} aria-hidden="true">
            <svg
              width={18}
              height={18}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>

          <TextFieldInput
            inputRef={inputRef}
            type="text"
            variant="standard"
            className={styles.inputControl}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={() => {
              if (suggestions && (suggestions.queries.length > 0 || suggestions.products.length > 0)) {
                setSuggestionsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder ?? labels.placeholder}
            disabled={disabled}
            autoFocus={autoFocus}
            InputProps={{ disableUnderline: true }}
            inputProps={{
              "aria-label": labels.searchAriaLabel,
              "aria-autocomplete": "list",
              "data-test-id": `${testId}-input`,
              "data-testid": `${testId}-input`,
            }}
          />

          {draft.length > 0 && (
            <OpsPressable
              type="button"
              className={styles.clearButton}
              onClick={handleClear}
              aria-label={labels.clearAriaLabel}
              title={labels.clearButton}
              data-test-id={`${testId}-clear`}
              data-testid={`${testId}-clear`}
            >
              <svg
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </OpsPressable>
          )}

          {/* Search Button — absolutely positioned inside the input field, flush right */}
          <OpsPressable
            type="button"
            className={styles.searchButton}
            onClick={() => executeSearch()}
            disabled={disabled || isLoading}
            data-test-id={`${testId}-button`}
            data-testid={`${testId}-button`}
            aria-label={labels.searchButton}
          >
            {isLoading ? (
              <div
                className={styles.spinner}
                style={{ width: 14, height: 14, borderWidth: 2 }}
              />
            ) : (
              <svg
                width={14}
                height={14}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            )}
            <span className={styles.buttonText} data-test-id={`${testId}-button-label`} data-testid={`${testId}-button-label`}>{labels.searchButton}</span>
          </OpsPressable>

          {/* Amazon / Walmart Style Typeahead Autocomplete Popover */}
          {suggestionsOpen && suggestions && (
            <div
              className={styles.suggestionsDropdown}
              role="listbox"
              data-test-id={`${testId}-suggestions`}
              data-testid={`${testId}-suggestions`}
            >
              {suggestions.queries.length > 0 && (
                <div className={styles.suggestionSection} data-test-id={`${testId}-suggestions-queries`} data-testid={`${testId}-suggestions-queries`}>
                  <div className={styles.suggestionSectionHeader} data-test-id={`${testId}-suggestions-queries-heading`} data-testid={`${testId}-suggestions-queries-heading`}>
                    {labels.suggestionsHeading}
                  </div>
                  {suggestions.queries.map((q, idx) => (
                    <div
                      key={`query-${idx}`}
                      className={`${styles.suggestionItem} ${
                        highlightedIndex === idx ? styles.suggestionItemActive : ""
                      }`}
                      role="option"
                      aria-selected={highlightedIndex === idx}
                      onClick={() => handleSelectSuggestion(q)}
                      data-test-id={`${testId}-suggestion-query-${idx}`}
                      data-testid={`${testId}-suggestion-query-${idx}`}
                    >
                      <svg
                        width={15}
                        height={15}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                      <span className={styles.suggestionQueryText} data-test-id={`${testId}-suggestion-query-${idx}-value`} data-testid={`${testId}-suggestion-query-${idx}-value`}>{q}</span>
                    </div>
                  ))}
                </div>
              )}

              {suggestions.categories.length > 0 && (
                <div className={styles.suggestionSection} data-test-id={`${testId}-suggestions-categories`} data-testid={`${testId}-suggestions-categories`}>
                  <div className={styles.suggestionSectionHeader} data-test-id={`${testId}-suggestions-categories-heading`} data-testid={`${testId}-suggestions-categories-heading`}>
                    {labels.categoriesHeading}
                  </div>
                  {suggestions.categories.map((cat, idx) => (
                    <div
                      key={`cat-${idx}`}
                      className={styles.suggestionItem}
                      onClick={() => handleSelectSuggestion(cat)}
                      data-test-id={`${testId}-suggestion-category-${idx}`}
                      data-testid={`${testId}-suggestion-category-${idx}`}
                    >
                      <svg
                        width={15}
                        height={15}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                      </svg>
                      <span className={styles.suggestionQueryText} data-test-id={`${testId}-suggestion-category-${idx}-label`} data-testid={`${testId}-suggestion-category-${idx}-label`}>
                        Search for “{draft}” in{" "}
                        <strong style={{ color: "#1b6b47" }} data-test-id={`${testId}-suggestion-category-${idx}-value`} data-testid={`${testId}-suggestion-category-${idx}-value`}>{cat}</strong>
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {suggestions.products.length > 0 && (
                <div className={styles.suggestionSection} data-test-id={`${testId}-suggestions-products`} data-testid={`${testId}-suggestions-products`}>
                  <div className={styles.suggestionSectionHeader} data-test-id={`${testId}-suggestions-products-heading`} data-testid={`${testId}-suggestions-products-heading`}>
                    {labels.topProductsHeading}
                  </div>
                  {suggestions.products.map((prod) => (
                    <div
                      key={`prod-${prod.productId}`}
                      className={styles.productPreviewRow}
                      onClick={() => handleSelectSuggestion(prod.title)}
                      data-test-id={`${testId}-suggestion-product-${prod.productId}`}
                      data-testid={`${testId}-suggestion-product-${prod.productId}`}
                    >
                      {prod.thumbnail && (
                        <img
                          src={prod.thumbnail}
                          alt={prod.title}
                          className={styles.productPreviewThumb}
                          data-test-id={`${testId}-suggestion-product-${prod.productId}-image`}
                          data-testid={`${testId}-suggestion-product-${prod.productId}-image`}
                        />
                      )}
                      <div className={styles.productPreviewDetails}>
                        <div className={styles.productPreviewTitle} data-test-id={`${testId}-suggestion-product-${prod.productId}-title`} data-testid={`${testId}-suggestion-product-${prod.productId}-title`}>
                          {prod.title}
                        </div>
                        <div className={styles.productPreviewMeta}>
                          {prod.brand && <span data-test-id={`${testId}-suggestion-product-${prod.productId}-brand`} data-testid={`${testId}-suggestion-product-${prod.productId}-brand`}>{prod.brand}</span>}
                          {prod.price !== undefined && (
                            <span className={styles.productPreviewPrice} data-test-id={`${testId}-suggestion-product-${prod.productId}-price`} data-testid={`${testId}-suggestion-product-${prod.productId}-price`}>
                              ${prod.price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

      </form>

      {/* Status Row */}
      <div className={styles.statusRow} data-test-id={`${testId}-status`} data-testid={`${testId}-status`}>
        <div className={styles.resultCount} data-test-id={`${testId}-results-count`} data-testid={`${testId}-results-count`}>
          {activeQuery ? (
            <span className={styles.activeQueryChip} data-test-id={`${testId}-active-query`} data-testid={`${testId}-active-query`}>
              {resultsCount !== undefined
                ? labels.resultsCountTemplate
                    .replace("{count}", String(resultsCount))
                    .replace("{query}", activeQuery)
                : `“${activeQuery}”`}
              <OpsPressable
                type="button"
                className={styles.clearLink}
                onClick={handleClear}
                aria-label={labels.clearAriaLabel}
                data-test-id={`${testId}-status-clear`}
                data-testid={`${testId}-status-clear`}
              >
                Clear
              </OpsPressable>
            </span>
          ) : resultsCount !== undefined ? (
            labels.allProductsTemplate.replace("{count}", String(resultsCount))
          ) : totalCount !== undefined ? (
            labels.allProductsTemplate.replace("{count}", String(totalCount))
          ) : null}

          {serverTimeMs !== undefined && (
            <span className={styles.latencyBadge} title="Replicated Server Response Time" data-test-id={`${testId}-server-response-time`} data-testid={`${testId}-server-response-time`}>
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {serverTimeMs / 1000}s server response
            </span>
          )}
        </div>

      </div>
    </div>
  );

  // If variant is "bar", only render the search bar and status
  if (variant === "bar") {
    return searchBarContent;
  }

  // Full Card mode: Shows the complete card with the space where we see the products! (Requirement 2)
  return (
    <CardFrame variant="default" disabledBgCard={disabledBgCard} className={`ops-product-search-card ${className}`.trim()} data={null} style={{ width: "100%", ...style }} data-test-id={testId} data-testid={testId}>
      <div className={styles.cardContentWrap} style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
        <header className="ops-card__header" style={{ marginBottom: 4 }}>
          <div className="ops-card__heading">
            <OpsText
              kind="title"
              component="h3"
              style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "#172a22" }}
              data-test-id={`${testId}-title`}
              data-testid={`${testId}-title`}
            >
              {labels.title}
            </OpsText>
            {labels.subtitle && (
              <OpsText
                kind="body"
                component="p"
                style={{ fontSize: 13, color: "#557265", margin: "4px 0 0" }}
                data-test-id={`${testId}-subtitle`}
                data-testid={`${testId}-subtitle`}
              >
                {labels.subtitle}
              </OpsText>
            )}
          </div>
        </header>

        {searchBarContent}

        {/* Product Results Space (Requirement 2) */}
        <section
          className={styles.resultsSpace}
          aria-label="Search results"
          data-test-id={`${testId}-results-space`}
          data-testid={`${testId}-results-space`}
        >
          {isLoading ? (
            /* 2-Second Simulated Loading State (Requirement 4) */
            <div className={styles.loadingContainer} data-test-id={`${testId}-loading`} data-testid={`${testId}-loading`}>
              <div className={styles.spinner} data-test-id={`${testId}-loading-spinner`} data-testid={`${testId}-loading-spinner`} />
              <div style={{ textAlign: "center" }}>
                <p className={styles.loadingHeading} data-test-id={`${testId}-loading-heading`} data-testid={`${testId}-loading-heading`}>{labels.loadingHeading}</p>
                <p className={styles.loadingSubtext} data-test-id={`${testId}-loading-description`} data-testid={`${testId}-loading-description`}>{labels.loadingSubtext}</p>
              </div>
              <div className={styles.loadingProgressBar} data-test-id={`${testId}-loading-progress`} data-testid={`${testId}-loading-progress`}>
                <div className={styles.loadingProgressFill} data-test-id={`${testId}-loading-progress-fill`} data-testid={`${testId}-loading-progress-fill`} />
              </div>
            </div>
          ) : renderResults ? (
            renderResults(displayedProducts)
          ) : displayedProducts.length > 0 ? (
            <div className={styles.resultsGridContainer} data-test-id={`${testId}-results-grid`} data-testid={`${testId}-results-grid`}>
              <ProductPickerCard
                testId={`${testId}-picker`}
                products={displayedProducts}
                packagingOptions={packagingOptions}
                labels={sampleProductPickerCardLabels}
                selectedProductLines={selectedProductLines}
                onAdd={(productId, variantId, qty, price) => {
                  const product = displayedProducts.find((p) => p.productId === productId);
                  if (product) {
                    onAddProduct?.(product, variantId, qty, price);
                  }
                }}
              />
            </div>
          ) : (
            /* Empty State */
            <div className={styles.emptyState} data-test-id={`${testId}-empty-state`} data-testid={`${testId}-empty-state`}>
              <svg
                width={38}
                height={38}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6c887a"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
              <h4 className={styles.emptyStateTitle} data-test-id={`${testId}-empty-state-title`} data-testid={`${testId}-empty-state-title`}>
                {labels.noResultsTemplate.replace("{query}", activeQuery)}
              </h4>
              <p className={styles.emptyStateText} data-test-id={`${testId}-empty-state-description`} data-testid={`${testId}-empty-state-description`}>
                We couldn't find any products matching your search term. Try checking for
                typos or searching for a general category like “Jackets”, “Merino”, or “Pants”.
              </p>
              <OpsPressable
                type="button"
                className={styles.emptyStateBtn}
                onClick={handleClear}
                data-test-id={`${testId}-reset`}
                data-testid={`${testId}-reset`}
              >
                <span data-test-id={`${testId}-reset-label`} data-testid={`${testId}-reset-label`}>{labels.resetButton}</span>
              </OpsPressable>
            </div>
          )}
          {canLoadMore && !isLoading && (
            <div className={styles.loadMoreWrap} data-test-id={`${testId}-load-more`} data-testid={`${testId}-load-more`}>
              <OpsPressable
                type="button"
                className={styles.loadMoreButton}
                onClick={() => void handleLoadMore()}
                disabled={isLoadingMore || disabled}
                aria-busy={isLoadingMore}
                data-test-id={`${testId}-show-more`}
                data-testid={`${testId}-show-more`}
              >
                <span data-test-id={`${testId}-show-more-label`} data-testid={`${testId}-show-more-label`}>{isLoadingMore
                  ? labels.loadingMoreProducts ?? defaultProductSearchCardLabels.loadingMoreProducts
                  : labels.showMoreProducts ?? defaultProductSearchCardLabels.showMoreProducts}</span>
              </OpsPressable>
              {totalCount !== undefined && (
                <span className={styles.loadMoreCount} data-test-id={`${testId}-load-more-count`} data-testid={`${testId}-load-more-count`}>
                  {displayedProducts.length.toLocaleString()} of {totalCount.toLocaleString()} products
                </span>
              )}
            </div>
          )}
        </section>
      </div>
    </CardFrame>
  );
});

export default ProductSearchCard;
