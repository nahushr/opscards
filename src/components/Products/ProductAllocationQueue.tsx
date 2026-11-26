import { useEffect, useMemo, useRef, useState, type CSSProperties, type Ref } from "react";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import { SearchInput } from "../Primitives/inputs";
import { AppCircularProgress } from "../Primitives/feedback";
import { GridProductDetailsCell, type GridProductDetailsData } from "../Grid/GridProductDetailsCell";
import { GridChip } from "../Grid/GridChip";
import type { OpsChipConfig } from "../Content/OpsViewSchemaRenderer";
import type { ProductImageGalleryLabels } from "./ProductImageGallery";
import styles from "../../styles/products.module.scss";

export interface ProductAllocationQueueItem {
  id: string | number;
  product: GridProductDetailsData;
  quantity: number;
  placedQuantity?: number;
  packageCount?: number;
}

export interface ProductAllocationQueueLabels {
  queueAriaLabel: string;
  title: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  loadingAriaLabel: string;
  loadingText: string;
  updatingResults: string;
  noServerResults: string;
  noSearchMatches: string;
  noProducts: string;
  placedStatus: string;
  partialStatus: string;
  needsReviewStatus: string;
  packageSingular: string;
  packagePlural: string;
  /** Supports {count} and {package}. */
  singlePackageTemplate: string;
  /** Supports {count} and {package}. */
  multiplePackagesTemplate: string;
  /** Supports {placed}, {quantity}, {packageSummary}, and {status}. */
  placementTemplate: string;
  /** Supports {count}. */
  resultsTemplate: string;
  /** Supports {count} and {total}. */
  matchingTemplate: string;
  /** Supports {count}. */
  productsTemplate: string;
}

export interface ProductAllocationQueueProps {
  items: readonly ProductAllocationQueueItem[];
  /** Called with the complete item on every card click, or when Enter selects the first search result. */
  onSelectProduct: (item: ProductAllocationQueueItem) => void;
  imageGalleryLabels: ProductImageGalleryLabels;
  rootRef?: Ref<HTMLElement>;
  selectedProductId?: string | number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** `server` displays the caller-provided results without filtering them again in the browser. */
  filterMode?: "local" | "server";
  /** Shows an in-list progress state while the caller is loading results. */
  loading?: boolean;
  labels: ProductAllocationQueueLabels;
  /** Maximum list height; server filtering keeps this height while results change. */
  maxListHeight?: number | string;
  /** Optional custom OpsCard chips rendered in the queue header. */
  chips?: readonly OpsChipConfig[];
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
  testId?: string;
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
  items,
  onSelectProduct,
  imageGalleryLabels,
  rootRef,
  selectedProductId,
  searchValue,
  onSearchChange,
  filterMode = "local",
  loading = false,
  labels,
  maxListHeight = 520,
  chips,
  onCustomConsoleLog,
  testId = "product-allocation-queue",
}: Readonly<ProductAllocationQueueProps>): JSX.Element {
  const emitLog = (event: string, payload: unknown): void => {
    onCustomConsoleLog?.(event, payload);
  };
  const [internalSearch, setInternalSearch] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const query = searchValue ?? internalSearch;
  const normalizedQuery = query.trim().toLocaleLowerCase();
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

  function selectFirstMatch() {
    if (!loading && filteredItems[0]) {
      onSelectProduct(filteredItems[0]);
      emitLog("selectProduct", { id: filteredItems[0].id, title: filteredItems[0].product.title });
    }
  }

  return (
    <section ref={rootRef} className={styles.queue} aria-label={labels.queueAriaLabel} data-testid={testId}>
      <div className={styles.header}>
        <h3>{labels.title}</h3>
        {chips && chips.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
            {chips.map((chip, idx) => (
              <GridChip key={`${chip.label}-${idx}`} label={chip.label} tone={chip.tone ?? "slate"} color={chip.color} size="small" />
            ))}
          </div>
        )}
      </div>
      <SearchInput
        value={query}
        onChange={updateSearch}
        onEnter={selectFirstMatch}
        placeholder={labels.searchPlaceholder}
        inputAriaLabel={labels.searchAriaLabel}
        testId={`${testId}-search`}
        disabled={loading}
        minCharacters={0}
        className={styles.searchField}
      />
      <div ref={listRef} className={styles.list} style={listStyle} data-testid={`${testId}-items`} aria-busy={loading}>
        {loading ? (
          <div className={styles.loading} role="status" aria-live="polite">
            <AppCircularProgress size={20} thickness={4} aria-label={labels.loadingAriaLabel} />
            <span>{labels.loadingText}</span>
          </div>
        ) : (
          <>
            {filteredItems.map(item => {
              const placement = placementLabel(item, labels);
              const selected = selectedProductId != null && String(selectedProductId) === String(item.id);
              const itemId = String(item.id).replace(/[^a-zA-Z0-9_-]/g, "-");
              return (
                <button
                  type="button"
                  key={String(item.id)}
                  className={styles.product}
                  data-testid={`${testId}-product-${itemId}`}
                  data-fully-placed={placement.fullyPlaced}
                  aria-pressed={selected}
                  onClick={() => {
                    onSelectProduct(item);
                    emitLog("selectProduct", { id: item.id, title: item.product.title });
                  }}
                >
                  <GridProductDetailsCell
                    imageGalleryLabels={imageGalleryLabels}
                    density="compact"
                    imageSize={42}
                    imageInteractive={false}
                    showCategories={false}
                    multilineTitle
                    showSku={false}
                    data={item.product}
                    testId={`${testId}-identity-${itemId}`}
                  />
                  <small className={placement.fullyPlaced ? styles.placedMeta : undefined}>
                    {placement.fullyPlaced && <CheckCircleOutline aria-hidden="true" />}
                    {placement.text}
                  </small>
                </button>
              );
            })}
            {filteredItems.length === 0 && (
              <p className={styles.empty}>
                {filterMode === "server" ? labels.noServerResults : items.length ? labels.noSearchMatches : labels.noProducts}
              </p>
            )}
          </>
        )}
      </div>
      <div className={styles.footer} data-testid={`${testId}-footer`}>
        <span>
          {loading
            ? labels.updatingResults
            : filterMode === "server"
              ? interpolate(labels.resultsTemplate, { count: filteredItems.length })
              : normalizedQuery
                ? interpolate(labels.matchingTemplate, { count: filteredItems.length, total: items.length })
                : interpolate(labels.productsTemplate, { count: items.length })}
        </span>
      </div>
    </section>
  );
}
