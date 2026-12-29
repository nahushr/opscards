import { useRef, type KeyboardEvent, type ReactNode } from "react";
import styles from "../../styles/navigation.module.scss";

export interface HorizontalTabsNavigationItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface HorizontalTabsNavigationProps {
  tabs: readonly HorizontalTabsNavigationItem[];
  ariaLabel: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  testId?: string;
}

/** Compact, controlled horizontal tabs matching the Company Settings form navigation. */
export function HorizontalTabsNavigation({
  tabs,
  ariaLabel,
  selectedId,
  onSelect,
  testId = "horizontal-tabs-navigation",
}: Readonly<HorizontalTabsNavigationProps>): JSX.Element {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number): void => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();

    const enabledIndexes = tabs.reduce<number[]>((indexes, tab, index) => {
      if (!tab.disabled) indexes.push(index);
      return indexes;
    }, []);
    if (enabledIndexes.length === 0) return;

    const currentEnabledPosition = enabledIndexes.indexOf(currentIndex);
    let nextIndex: number;
    if (event.key === "Home") nextIndex = enabledIndexes[0];
    else if (event.key === "End") nextIndex = enabledIndexes[enabledIndexes.length - 1];
    else {
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const start = currentEnabledPosition < 0 ? 0 : currentEnabledPosition;
      const nextPosition = (start + direction + enabledIndexes.length) % enabledIndexes.length;
      nextIndex = enabledIndexes[nextPosition];
    }

    tabRefs.current[nextIndex]?.focus();
    onSelect(tabs[nextIndex].id);
  };

  return (
    <div className={styles.horizontalTabsNavigation} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab, index) => {
        const isSelected = selectedId === tab.id;
        return (
          <button
            key={tab.id}
            ref={(element) => { tabRefs.current[index] = element; }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-disabled={tab.disabled || undefined}
            tabIndex={isSelected ? 0 : -1}
            className={`${styles.horizontalTabsTab}${isSelected ? ` ${styles.horizontalTabsTabSelected}` : ""}`}
            data-testid={`${testId}-tab-${tab.id}`}
            disabled={tab.disabled}
            onClick={() => onSelect(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.icon && <span className={styles.horizontalTabsIcon} aria-hidden="true">{tab.icon}</span>}
            <span className={styles.horizontalTabsLabel}>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && tab.badge !== "" && (
              <span className={styles.horizontalTabsBadge}>{tab.badge}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

