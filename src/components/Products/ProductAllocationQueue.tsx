import { useEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from "react";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import { AppButton, OpsPressable, SearchInput } from "../Primitives/inputs";
import { AppCircularProgress } from "../Primitives/feedback";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import { GridChip } from "../Grid/GridChip";
import type { OpsBaseComponentProps, OpsChipSpec } from "../../models";
import type { ProductImageGalleryLabels } from "./ProductImageGallery";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import styles from "../../styles/products.module.scss";

export type { ProductAllocationQueueItem, ProductAllocationQueueLabels } from "./productTypes";
import type { ProductAllocationQueueItem, ProductAllocationQueueLabels } from "./productTypes";

export interface ProductAllocationQueueFetchParams {
  query: string;
  limit: number;
  offset?: number;
}

export type ProductAllocationQueueFetchResult =
  | readonly ProductAllocationQueueItem[]
  | {
      items: readonly ProductAllocationQueueItem[];
      total?: number;
    };

export interface ProductAllocationQueueProps extends OpsBaseComponentProps {
  items?: readonly ProductAllocationQueueItem[];
  /** Async server-side loader invoked on mount and when the search is submitted. */
  fetchItems?: (params: ProductAllocationQueueFetchParams) => Promise<ProductAllocationQueueFetchResult>;
  /** Number of items requested from `fetchItems` initially and per search. Defaults to 25. */
  initialLimit?: number;
  /** Initial selected product id when `selectedProductId` is uncontrolled. */
  defaultSelectedProductId?: string | number;
  /** Called with the complete item when a product card is selected. */
  onSelectProduct?: (item: ProductAllocationQueueItem) => void;
  imageGalleryLabels?: ProductImageGalleryLabels;
  rootRef?: Ref<HTMLElement>;
  selectedProductId?: string | number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Called only when the user submits the current search with Enter or the Search button. */
  onSearchSubmit?: (value: string) => void;
  /** Renders the submit control as a compact, accessible search icon button. */
  iconOnlySearchButton?: boolean;
  /** `server` displays the caller-provided or `fetchItems` results without filtering them again in the browser. */
  filterMode?: "local" | "server";
  /** Shows an in-list progress state while the caller is loading results. */
  loading?: boolean;
  labels: ProductAllocationQueueLabels;
  /** Maximum list height; server filtering keeps this height while results change. */
  maxListHeight?: number | string;
  /** Optional custom OpsCard chips rendered in the queue header. */
  chips?: readonly OpsChipSpec[];
}

function productSearchText(item: ProductAllocationQueueItem): string {
  const product = item.product;
  return [
    item.id,
    product.title,
    product.brand,
    product.sku,
    product.sizeLabel,
    product.colorLabel,
    product.variantLabel,
  ].filter(Boolean).join(" ").toLocaleLowerCase();
}

function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

function placementLabel(
  item: ProductAllocationQueueItem,
  labels: ProductAllocationQueueLabels,
): { text: string; fullyPlaced: boolean } {
  const placed = item.placedQuantity ?? 0;
  const fullyPlaced = item.quantity > 0 && placed >= item.quantity;
  const packageSummary = item.packageCount && item.packageCount > 0
    ? interpolate(
      item.packageCount === 1 ? labels.singlePackageTemplate : labels.multiplePackagesTemplate,
      {
        count: item.packageCount,
        package: item.packageCount === 1 ? labels.packageSingular : labels.packagePlural,
      },
    )
    : "";
  const status = fullyPlaced ? labels.placedStatus : placed > 0 ? labels.partialStatus : labels.needsReviewStatus;
  return {
    text: interpolate(labels.placementTemplate, {
      placed,
      quantity: item.quantity,
      packageSummary,
      status,
    }),
    fullyPlaced,
  };
}

/** Searchable product queue with per-line placement progress for fulfillment workflows. */
export function ProductAllocationQueue({
  items: propItems,
  fetchItems,
  initialLimit = 25,
  defaultSelectedProductId,
  onSelectProduct,
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  rootRef,
  selectedProductId: controlledSelectedProductId,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  iconOnlySearchButton = false,
  filterMode: propFilterMode,
  loading: controlledLoading,
  labels,
  maxListHeight = 520,
  chips,
  testId = "product-allocation-queue",
}: Readonly<ProductAllocationQueueProps>): JSX.Element {
  const emitLog = (_event: string, _payload: unknown): void => {
  };
  const filterMode = propFilterMode ?? (fetchItems ? "server" : "local");
  const [internalSearch, setInternalSearch] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState(searchValue ?? "");
  const [searchRevision, setSearchRevision] = useState(0);
  const [internalSelectedId, setInternalSelectedId] = useState<string | number | undefined>(defaultSelectedProductId);
  const [fetchedItems, setFetchedItems] = useState<readonly ProductAllocationQueueItem[]>(propItems ?? []);
  const [fetchedTotal, setFetchedTotal] = useState<number | undefined>(undefined);
  const [internalLoading, setInternalLoading] = useState(Boolean(fetchItems && !(propItems && propItems.length > 0)));
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const loadingMoreRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedProductId = controlledSelectedProductId ?? internalSelectedId;
  const loading = controlledLoading ?? internalLoading;
  const items = fetchItems ? fetchedItems : (propItems ?? []);
  const query = searchValue ?? internalSearch;
  const normalizedQuery = submittedQuery.trim().toLocaleLowerCase();

  useEffect(() => {
    if (!fetchItems) return undefined;
    let active = true;
    setInternalLoading(true);
    void Promise.resolve(fetchItems({ query: submittedQuery.trim(), limit: initialLimit, offset: 0 }))
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res)) {
          setFetchedItems(res);
          setFetchedTotal(undefined);
          setHasMore(res.length >= initialLimit);
        } else {
          const payload = res as { items: readonly ProductAllocationQueueItem[]; total?: number };
          setFetchedItems(payload.items);
          setFetchedTotal(payload.total);
          setHasMore(
            payload.total !== undefined
              ? payload.items.length < payload.total
              : payload.items.length >= initialLimit,
          );
        }
      })
      .finally(() => {
        if (active) setInternalLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchItems, initialLimit, searchRevision, submittedQuery]);

  const filteredItems = useMemo(() => {
    if (filterMode === "server" || !normalizedQuery) return [...items];
    return items.filter(item => productSearchText(item).includes(normalizedQuery));
  }, [filterMode, items, normalizedQuery]);
  const listHeight = typeof maxListHeight === "number" ? `${maxListHeight}px` : maxListHeight;
  const listStyle: CSSProperties = {
    maxHeight: listHeight,
    ...(filterMode === "server" ? { height: listHeight } : {}),
  };

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, []);

  function updateSearch(value: string) {
    if (searchValue == null) setInternalSearch(value);
    onSearchChange?.(value);
    emitLog("searchChange", { query: value, filterMode });
  }

  function handleSelect(item: ProductAllocationQueueItem) {
    if (controlledSelectedProductId === undefined) {
      setInternalSelectedId(item.id);
    }
    onSelectProduct?.(item);
    emitLog("selectProduct", { id: item.id, title: item.product.title });
  }

  function submitSearch() {
    const nextQuery = query.trim();
    setSubmittedQuery(nextQuery);
    setSearchRevision((revision) => revision + 1);
    onSearchSubmit?.(nextQuery);
    emitLog("search", { query: nextQuery, filterMode });
  }

  const canLoadMore = Boolean(
    fetchItems &&
      fetchedItems.length > 0 &&
      (fetchedTotal !== undefined ? fetchedItems.length < fetchedTotal : hasMore),
  );

  async function handleLoadMore() {
    if (!fetchItems || loadingMoreRef.current || loading) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const res = await fetchItems({
        query: submittedQuery.trim(),
        limit: initialLimit,
        offset: fetchedItems.length,
      });
      const nextPageItems = Array.isArray(res)
        ? res
        : (res as { items: readonly ProductAllocationQueueItem[]; total?: number }).items;
      const nextTotal = Array.isArray(res)
        ? fetchedTotal
        : (res as { items: readonly ProductAllocationQueueItem[]; total?: number }).total;
      const existingIds = new Set(fetchedItems.map((item) => String(item.id)));
      const merged = [
        ...fetchedItems,
        ...nextPageItems.filter((item) => !existingIds.has(String(item.id))),
      ];
      setFetchedItems(merged);
      if (nextTotal !== undefined) setFetchedTotal(nextTotal);
      setHasMore(
        nextTotal !== undefined
          ? merged.length < nextTotal
          : nextPageItems.length >= initialLimit,
      );
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }

  return (
    <section ref={rootRef} className={styles.queue} aria-label={labels.queueAriaLabel} data-test-id={testId} data-testid={testId}>
      <div className={styles.header}>
        <h3 data-test-id={`${testId}-title`} data-testid={`${testId}-title`}>{labels.title}</h3>
        {chips && chips.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }} data-test-id={`${testId}-chips`} data-testid={`${testId}-chips`}>
            {chips.map((chip, idx) => (
              <GridChip key={`${chip.label}-${idx}`} label={chip.label} tone={chip.tone ?? "slate"} color={chip.color} size="small" testId={`${testId}-chip-${idx}`} />
            ))}
          </div>
        )}
      </div>
      <div className={`${styles.searchControl}${iconOnlySearchButton ? ` ${styles.searchControlIconButton}` : ""}`} role="search">
        <SearchInput
          value={query}
          onChange={updateSearch}
          onEnter={submitSearch}
          placeholder={labels.searchPlaceholder}
          inputAriaLabel={labels.searchAriaLabel}
          testId={`${testId}-search`}
          disabled={loading}
          minCharacters={0}
          className={`${styles.searchField}${iconOnlySearchButton ? ` ${styles.searchFieldIconButton}` : ""}`}
        />
        <AppButton
          type="button"
          variant="contained"
          color="primary"
          size="small"
          className={`${styles.searchButton}${iconOnlySearchButton ? ` ${styles.searchButtonIconOnly}` : ""}`}
          onClick={submitSearch}
          disabled={loading}
          aria-label={iconOnlySearchButton ? labels.searchButton : undefined}
          title={iconOnlySearchButton ? labels.searchButton : undefined}
          startIcon={<SearchOutlined fontSize="small" />}
          data-test-id={`${testId}-search-submit`}
          data-testid={`${testId}-search-submit`}
        >
          {!iconOnlySearchButton && labels.searchButton}
        </AppButton>
      </div>
      <div ref={listRef} className={styles.list} style={listStyle} data-test-id={`${testId}-items`} data-testid={`${testId}-items`} aria-busy={loading}>
        {loading ? (
          <div className={styles.loading} role="status" aria-live="polite" data-test-id={`${testId}-loading`} data-testid={`${testId}-loading`}>
            <AppCircularProgress size={20} thickness={4} aria-label={labels.loadingAriaLabel} data-test-id={`${testId}-loading-progress`} data-testid={`${testId}-loading-progress`} />
            <span data-test-id={`${testId}-loading-message`} data-testid={`${testId}-loading-message`}>{labels.loadingText}</span>
          </div>
        ) : (
          <>
            {filteredItems.map(item => {
              const placement = placementLabel(item, labels);
              const selected = selectedProductId != null && String(selectedProductId) === String(item.id);
              const itemId = String(item.id).replace(/[^a-zA-Z0-9_-]/g, "-");
              const itemTestId = item.testId ?? `${testId}-product-${itemId}`;
              return (
                <OpsPressable
                  type="button"
                  key={String(item.id)}
                  className={styles.product}
                  data-test-id={itemTestId}
                  data-testid={itemTestId}
                  data-fully-placed={placement.fullyPlaced}
                  aria-pressed={selected}
                  onClick={() => handleSelect(item)}
                >
                  <GridProductDetailsCell
                    imageGalleryLabels={imageGalleryLabels}
                    framed={false}
                    density="compact"
                    imageSize={42}
                    imageInteractive={false}
                    showCategories={false}
                    multilineTitle
                    showSku={false}
                    data={item.product}
                    testId={`${testId}-identity-${itemId}`}
                  />
                  <small className={placement.fullyPlaced ? styles.placedMeta : undefined} data-test-id={`${testId}-placement-${itemId}`} data-testid={`${testId}-placement-${itemId}`}>
                    {placement.fullyPlaced && <CheckCircleOutline aria-hidden="true" />}
                    {placement.text}
                  </small>
                </OpsPressable>
              );
            })}
            {canLoadMore && (
              <div className={styles.loadMoreWrap}>
                <OpsPressable
                  type="button"
                  className={styles.loadMoreButton}
                  onClick={() => void handleLoadMore()}
                  disabled={loadingMore}
                  aria-busy={loadingMore}
                  data-test-id={`${testId}-show-more`}
                  data-testid={`${testId}-show-more`}
                >
                  <span data-test-id={`${testId}-show-more-label`} data-testid={`${testId}-show-more-label`}>{loadingMore
                    ? labels.loadingMoreProducts ?? "Loading more products…"
                    : labels.showMoreProducts ?? "Show more products"}</span>
                </OpsPressable>
              </div>
            )}
            {filteredItems.length === 0 && (
              <p className={styles.empty} data-test-id={`${testId}-empty`} data-testid={`${testId}-empty`}>
                {filterMode === "server" ? labels.noServerResults : items.length ? labels.noSearchMatches : labels.noProducts}
              </p>
            )}
          </>
        )}
      </div>
      <div className={styles.footer} data-test-id={`${testId}-footer`} data-testid={`${testId}-footer`}>
        <span data-test-id={`${testId}-footer-summary`} data-testid={`${testId}-footer-summary`}>
          {loading
            ? labels.updatingResults
            : filterMode === "server"
              ? fetchedTotal !== undefined
                ? interpolate(labels.matchingTemplate, { count: filteredItems.length, total: fetchedTotal })
                : interpolate(labels.resultsTemplate, { count: filteredItems.length })
              : normalizedQuery
                ? interpolate(labels.matchingTemplate, { count: filteredItems.length, total: items.length })
                : interpolate(labels.productsTemplate, { count: items.length })}
        </span>
      </div>
    </section>
  );
}
