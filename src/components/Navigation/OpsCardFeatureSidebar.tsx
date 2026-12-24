import { useState, type ReactNode } from "react";
import { OpsPressable } from "../Primitives/inputs";
import styles from "../../styles/navigation.module.scss";

export interface OpsCardFeatureSidebarEntry {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: string | number;
  reviewed?: boolean;
  disabled?: boolean;
}

export interface OpsCardFeatureSidebarSection {
  id: string;
  label: string;
  entries: readonly OpsCardFeatureSidebarEntry[];
}

export interface OpsCardFeatureSidebarLink {
  id: string;
  label: string;
}

export interface OpsCardFeatureSidebarProps {
  introduction?: OpsCardFeatureSidebarEntry;
  sections: readonly OpsCardFeatureSidebarSection[];
  activeEntryId?: string | null;
  quickLinks?: readonly OpsCardFeatureSidebarLink[];
  labels: {
    navigation: string;
    featureModules: string;
    inThisFeature: string;
    reviewed?: string;
  };
  maxHeight?: number | string;
  onNavigate?: (entry: OpsCardFeatureSidebarEntry) => void;
  onQuickLinkNavigate?: (link: OpsCardFeatureSidebarLink) => void;
}

const Check = ({ className }: { className?: string }): JSX.Element => (
  <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

function SidebarEntry({
  entry,
  active,
  labels,
  onNavigate,
}: {
  entry: OpsCardFeatureSidebarEntry;
  active: boolean;
  labels: OpsCardFeatureSidebarProps["labels"];
  onNavigate?: (entry: OpsCardFeatureSidebarEntry) => void;
}): JSX.Element {
  return (
    <OpsPressable
      type="button"
      className={`${styles.featureSidebarEntry} ${active ? styles.featureSidebarEntryActive : ""}`}
      aria-current={active ? "page" : undefined}
      disabled={entry.disabled}
      onClick={() => onNavigate?.(entry)}
    >
      {entry.reviewed ? (
        <span className={styles.featureSidebarReviewed} role="img" aria-label={labels.reviewed ?? "Reviewed"} title={labels.reviewed ?? "Reviewed"}>
          <Check />
        </span>
      ) : (
        <span className={styles.featureSidebarReviewedSpacer} aria-hidden="true" />
      )}
      <span className={styles.featureSidebarIcon} aria-hidden="true">{entry.icon}</span>
      <span className={styles.featureSidebarLabel}>{entry.label}</span>
      {entry.count != null && <span className={styles.featureSidebarCount}>{entry.count}</span>}
      {active && <span className={styles.featureSidebarCurrent}><Check /></span>}
    </OpsPressable>
  );
}

/** The grouped feature sidebar used by the OpsCards showcase, with host-supplied sections and links. */
export function OpsCardFeatureSidebar({
  introduction,
  sections,
  activeEntryId,
  quickLinks = [],
  labels,
  maxHeight = "min(78vh, 900px)",
  onNavigate,
  onQuickLinkNavigate,
}: Readonly<OpsCardFeatureSidebarProps>): JSX.Element {
  const [internalActiveId, setInternalActiveId] = useState(introduction?.id ?? sections[0]?.entries[0]?.id ?? "");
  const selectedId = activeEntryId === undefined ? internalActiveId : activeEntryId;
  const selectEntry = (entry: OpsCardFeatureSidebarEntry) => {
    if (activeEntryId === undefined) setInternalActiveId(entry.id);
    onNavigate?.(entry);
  };

  return (
    <nav className={styles.featureSidebar} aria-label={labels.navigation} style={{ maxHeight }}>
      {introduction && (
        <div className={styles.featureSidebarIntroduction}>
          <SidebarEntry entry={introduction} active={selectedId === introduction.id} labels={labels} onNavigate={selectEntry} />
        </div>
      )}
      <div className={styles.featureSidebarHeading}>{labels.featureModules}</div>
      <div className={styles.featureSidebarSections}>
        {sections.map((section) => (
          <section className={styles.featureSidebarSection} key={section.id} aria-label={section.label}>
            <h2 className={styles.featureSidebarSectionLabel}>{section.label}</h2>
            {section.entries.map((entry) => (
              <SidebarEntry key={entry.id} entry={entry} active={selectedId === entry.id} labels={labels} onNavigate={selectEntry} />
            ))}
          </section>
        ))}
      </div>
      {quickLinks.length > 0 && (
        <section className={styles.featureSidebarQuickLinks} aria-label={labels.inThisFeature}>
          <h2 className={styles.featureSidebarQuickLinksTitle}>{labels.inThisFeature}</h2>
          <ul>
            {quickLinks.map((link) => (
              <li key={link.id}>
                <button type="button" className={styles.featureSidebarQuickLink} onClick={() => onQuickLinkNavigate?.(link)}>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </nav>
  );
}
