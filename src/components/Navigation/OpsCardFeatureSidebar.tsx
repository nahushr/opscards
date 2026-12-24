import { useState, type ReactNode } from "react";
import { OpsPressable } from "../Primitives/inputs";
import styles from "../../styles/navigation.module.scss";

export interface OpsCardFeatureSidebarEntry {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: string | number;
  reviewed?: boolean;
  mcpEnabled?: boolean;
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
    mcpEnabled?: string;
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

const ClaudeMcpBadge = ({ className }: { className?: string }): JSX.Element => (
  <svg className={className} width="14" height="14" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <rect width="48" height="48" rx="10" fill="#2A1E17" />
    <g stroke="#D97757" strokeWidth="3.2" strokeLinecap="round">
      <line x1="24" y1="11" x2="24" y2="37" />
      <line x1="11" y1="24" x2="37" y2="24" />
      <line x1="14.8" y1="14.8" x2="33.2" y2="33.2" />
      <line x1="33.2" y1="14.8" x2="14.8" y2="33.2" />
      <line x1="19" y1="12" x2="29" y2="36" />
      <line x1="29" y1="12" x2="19" y2="36" />
    </g>
    <circle cx="24" cy="24" r="3.5" fill="#F4A282" />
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
      {entry.mcpEnabled && (
        <span className={styles.featureSidebarMcp} role="img" aria-label={labels.mcpEnabled ?? "MCP server available"} title={labels.mcpEnabled ?? "MCP server available — AI can connect to this tab"}>
          <ClaudeMcpBadge />
        </span>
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
