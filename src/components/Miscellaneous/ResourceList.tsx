import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { GridDataCell } from "../Grid/GridCells";
import { SearchInput } from "../Primitives/inputs";
import styles from "../../styles/miscellaneous.module.scss";

export type ResourceListDataType = "email" | "phone" | "text";

export interface ResourceListItem {
  id: string | number;
  type: ResourceListDataType;
  value: string;
  /** Used for clickable phone entries that need a country flag. */
  countryCode?: string;
  /** Optional leading icon for plain-text entries. */
  icon?: ReactNode;
}

export interface ResourceListLabels {
  searchPlaceholder: string;
  searchAriaLabel: string;
  listAriaLabel: string;
  emptyMessage: string;
  noResultsMessage: string;
  showMoreLabel: string;
  /** Supports {visible} and {total}. */
  resultCountTemplate: string;
}

export interface ResourceListProps {
  items: readonly ResourceListItem[];
  labels: ResourceListLabels;
  searchable?: boolean;
  pageSize?: number;
  maxHeight?: CSSProperties["maxHeight"];
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

const interpolateCount = (template: string, visible: number, total: number): string =>
  template
    .replace("{visible}", visible.toLocaleString())
    .replace("{total}", total.toLocaleString());

/** Searchable list for email, phone, and plain-text resources. */
export function ResourceList({
  items,
  labels,
  searchable = true,
  pageSize = 20,
  maxHeight = "min(62vh, 620px)",
  className,
  style,
  testId = "resource-list",
}: Readonly<ResourceListProps>): JSX.Element {
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const resolvedPageSize = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 20;
  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    if (!query) return items;
    return items.filter((item) => item.value.toLocaleLowerCase().includes(query));
  }, [items, searchTerm]);
  useEffect(() => setVisibleCount(resolvedPageSize), [resolvedPageSize]);
  const isSearching = searchTerm.trim().length > 0;
  const visibleItems = filteredItems.slice(0, isSearching ? resolvedPageSize : visibleCount);
  const rootClassName = [styles.resourceList, className].filter(Boolean).join(" ");

  return (
    <section className={rootClassName} style={style} data-testid={testId} data-test-id={testId}>
      {searchable && (
        <div className={styles.resourceListToolbar} role="search">
          <SearchInput
            value={searchTerm}
            onChange={(value) => {
              setSearchTerm(value);
              setVisibleCount(resolvedPageSize);
            }}
            onClear={() => {
              setSearchTerm("");
              setVisibleCount(resolvedPageSize);
            }}
            placeholder={labels.searchPlaceholder}
            inputAriaLabel={labels.searchAriaLabel}
            minCharacters={0}
            testId={`${testId}-search`}
            className={styles.resourceListSearch}
          />
          <span className={styles.resourceListCount} aria-live="polite">
            {interpolateCount(labels.resultCountTemplate, visibleItems.length, filteredItems.length)}
          </span>
        </div>
      )}
      {items.length === 0 ? (
        <p className={styles.resourceListEmpty}>{labels.emptyMessage}</p>
      ) : filteredItems.length === 0 ? (
        <p className={styles.resourceListEmpty} role="status">{labels.noResultsMessage}</p>
      ) : (
        <div className={styles.resourceListItems} style={{ maxHeight }} role="list" aria-label={labels.listAriaLabel}>
          {visibleItems.map((item) => (
            <div className={styles.resourceListItem} key={`${item.type}-${item.id}`} role="listitem">
              {item.type === "email" || item.type === "phone" ? (
                <GridDataCell
                  type={item.type}
                  value={item.value}
                  countryCode={item.countryCode}
                  showIcon
                  showFlag={item.type === "phone"}
                  wrap
                  title={item.value}
                  ariaLabel={item.type === "email" ? `Email ${item.value}` : `Call or text ${item.value}`}
                  className={styles.resourceListContact}
                  testId={`${testId}-item-${item.id}`}
                />
              ) : (
                <span className={styles.resourceListText} data-test-id={`${testId}-item-${item.id}`}>
                  {item.icon && <span className={styles.resourceListTextIcon} aria-hidden="true">{item.icon}</span>}
                  <span>{item.value}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}
      {!isSearching && visibleItems.length < filteredItems.length && (
        <button
          type="button"
          className={styles.resourceListShowMore}
          onClick={() => setVisibleCount((current) => Math.min(current + resolvedPageSize, filteredItems.length))}
          data-testid={`${testId}-show-more`}
          data-test-id={`${testId}-show-more`}
        >
          {labels.showMoreLabel}
        </button>
      )}
    </section>
  );
}

export default ResourceList;
