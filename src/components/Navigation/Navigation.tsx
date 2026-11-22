import { useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { OpsPressable, TextFieldInput } from "../Primitives/inputs";
import { AppAvatar } from "../Primitives/display";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/navigation.module.scss";
import type {
  EmailTemplateSidebarNavigationProps,
  NavigationEntry,
  NavigationTheme,
  OpsCardsSidebarNavigationProps,
  ProductModalTopNavigationBarProps,
  UltimateCompanySidebarNavigationProps,
} from "./types";

const themeVars = (theme?: NavigationTheme): CSSProperties => ({
  ...(theme?.accentColor ? { "--nav-accent": theme.accentColor } : {}),
  ...(theme?.accentSoftColor ? { "--nav-accent-soft": theme.accentSoftColor } : {}),
  ...(theme?.textColor ? { "--nav-text": theme.textColor } : {}),
  ...(theme?.mutedColor ? { "--nav-muted": theme.mutedColor } : {}),
  ...(theme?.borderColor ? { "--nav-border": theme.borderColor } : {}),
  ...(theme?.surfaceColor ? { "--nav-surface": theme.surfaceColor } : {}),
} as CSSProperties);

function Glyph({ name }: { name: string }): JSX.Element {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  switch (name.toLowerCase()) {
    case "dashboard": case "home": return <svg {...common}><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/></svg>;
    case "users": case "people": return <svg {...common}><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/></svg>;
    case "products": case "catalog": return <svg {...common}><path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></svg>;
    case "messages": case "message": case "inbox": return <svg {...common}><path d="M4 4h16v16H4z"/><path d="M4 13h4l2 3h4l2-3h4M8 8h8"/></svg>;
    case "orders": case "order": return <svg {...common}><path d="M5 4h14v17H5zM8 2v4m8-4v4M8 10h8m-8 4h8m-8 4h5"/></svg>;
    case "location": case "locations": case "store": return <svg {...common}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
    case "email": case "mail": return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
    case "settings": return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 2.9-.2-.1a1.7 1.7 0 0 0-1.9.4l-.1.1h-3.4l-.1-.2a1.7 1.7 0 0 0-1.6-1.1 1.7 1.7 0 0 0-1.2.5l-.1.1-2.9-1.7.1-.2A1.7 1.7 0 0 0 6.3 16l-.1-.1v-3.4l.2-.1a1.7 1.7 0 0 0 1.1-1.6 1.7 1.7 0 0 0-.5-1.2l-.1-.1 1.7-2.9.2.1a1.7 1.7 0 0 0 1.9-.4l.1-.1h3.4l.1.2a1.7 1.7 0 0 0 1.6 1.1 1.7 1.7 0 0 0 1.2-.5l.1-.1 2.9 1.7-.1.2a1.7 1.7 0 0 0 .4 1.9l.1.1v3.4z"/></svg>;
    case "calendar": return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>;
    case "help": return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.4 1.9c-1.2 1-1.9 1.3-1.9 2.6m0 3h.01"/></svg>;
    case "folder": case "file": return <svg {...common}><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 9h18"/></svg>;
    default: return <svg {...common}><circle cx="12" cy="12" r="8"/><path d="M12 8v8m-4-4h8"/></svg>;
  }
}

function EntryIcon({ entry }: { entry: NavigationEntry }): JSX.Element {
  if (entry.customIcon) return <span className={styles.entryIcon}>{entry.customIcon}</span>;
  return <span className={styles.entryIcon}><Glyph name={entry.icon ?? entry.label} /></span>;
}

function EntryButton({ entry, active, collapsed, completed, completedLabel, onNavigate, variant = "default" }: {
  entry: NavigationEntry; active: boolean; collapsed?: boolean; completed?: boolean; completedLabel?: string;
  onNavigate?: (entry: NavigationEntry) => void; variant?: "default" | "ops" | "email";
}): JSX.Element {
  return (
    <OpsPressable
      type="button"
      className={`${styles.entry} ${styles[`entry${variant[0].toUpperCase()}${variant.slice(1)}`]} ${active ? styles.entryActive : ""} ${entry.disabled ? styles.entryDisabled : ""}`}
      disabled={entry.disabled}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? entry.label : undefined}
      title={collapsed ? entry.label : undefined}
      onClick={() => onNavigate?.(entry)}
    >
      <EntryIcon entry={entry} />
      {!collapsed && <span className={styles.entryLabel}>{entry.label}</span>}
      {!collapsed && entry.badge && <span className={styles.entryBadge}>{entry.badge}</span>}
      {!collapsed && entry.count != null && <span className={styles.entryCount}>{entry.count}</span>}
      {completed && !collapsed && <span className={styles.completedMark} aria-label={completedLabel}>✓</span>}
    </OpsPressable>
  );
}

/** Responsive app navigation rail modeled after Ultimate Company's dashboard sidebar. */
export function UltimateCompanySidebarNavigation({ brand, sections, footerEntries = [], activeEntryId, collapsed, labels, theme, onNavigate, onCollapsedChange }: UltimateCompanySidebarNavigationProps): JSX.Element {
  const [internalActive, setInternalActive] = useState(activeEntryId ?? "");
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = collapsed ?? internalCollapsed;
  const selectedId = activeEntryId ?? internalActive;
  const setCollapsed = (next: boolean) => { if (collapsed == null) setInternalCollapsed(next); onCollapsedChange?.(next); };
  const select = (entry: NavigationEntry) => { if (activeEntryId == null) setInternalActive(entry.id); onNavigate?.(entry); };
  return (
    <aside className={`${styles.sidebar} ${styles.ultimateSidebar} ${isCollapsed ? styles.sidebarCollapsed : ""}`} style={themeVars(theme)}>
      <div className={styles.brandRow}>
        {brand.logoUrl ? <img className={styles.brandLogo} src={brand.logoUrl} alt={labels.brandMarkAlt} /> : <AppAvatar className={styles.brandMark}>{brand.mark ?? brand.name.slice(0, 1)}</AppAvatar>}
        {!isCollapsed && <OpsText kind="subheader" className={styles.brandName}>{brand.name}</OpsText>}
        <OpsPressable type="button" className={styles.collapseButton} onClick={() => setCollapsed(!isCollapsed)} aria-label={isCollapsed ? labels.expand : labels.collapse} title={isCollapsed ? labels.expand : labels.collapse}>{isCollapsed ? "›" : "‹"}</OpsPressable>
      </div>
      <nav className={styles.sidebarNav} aria-label={labels.navigation}>
        {sections.map((section, index) => <div key={section.id} className={styles.navSection}>
          {section.label && !isCollapsed && <OpsText kind="overline" className={styles.sectionLabel}>{section.label}</OpsText>}
          {section.entries.map((entry) => <EntryButton key={entry.id} entry={entry} active={entry.id === selectedId} collapsed={isCollapsed} onNavigate={select} />)}
          {index < sections.length - 1 && <div className={styles.sectionDivider} />}
        </div>)}
      </nav>
      {footerEntries.length > 0 && <nav className={styles.sidebarFooter} aria-label={labels.navigation}>{footerEntries.map((entry) => <EntryButton key={entry.id} entry={entry} active={entry.id === selectedId} collapsed={isCollapsed} onNavigate={select} />)}</nav>}
    </aside>
  );
}

/** Searchable template-library navigation with grouped template entries. */
export function EmailTemplateSidebarNavigation({ title, sections, activeEntryId, searchValue, labels, theme, onNavigate, onSearchChange }: EmailTemplateSidebarNavigationProps): JSX.Element {
  const [internalSearch, setInternalSearch] = useState("");
  const [internalActive, setInternalActive] = useState(activeEntryId ?? "");
  const query = (searchValue ?? internalSearch).trim().toLowerCase();
  const visibleSections = useMemo(() => sections.map(section => ({ ...section, entries: section.entries.filter(entry => `${entry.label} ${entry.badge ?? ""}`.toLowerCase().includes(query)) })).filter(section => section.entries.length > 0), [sections, query]);
  const select = (entry: NavigationEntry) => { if (activeEntryId == null) setInternalActive(entry.id); onNavigate?.(entry); };
  return (
    <aside className={`${styles.sidebar} ${styles.emailSidebar}`} style={themeVars(theme)}>
      <OpsText kind="overline" className={styles.emailEyebrow}>{labels.navigation}</OpsText>
      <OpsText kind="heading" className={styles.emailTitle}>{title}</OpsText>
      <div className={styles.emailSearchRow}>
        <TextFieldInput
          className={styles.emailSearch}
          type="search"
          size="small"
          fullWidth
          value={searchValue ?? internalSearch}
          placeholder={labels.searchPlaceholder}
          inputProps={{ "aria-label": labels.searchAriaLabel }}
          onChange={(event) => { if (searchValue == null) setInternalSearch(event.target.value); onSearchChange?.(event.target.value); }}
        />
        {(searchValue ?? internalSearch) && <OpsPressable type="button" className={styles.clearSearch} aria-label={labels.clearSearch} title={labels.clearSearch} onClick={() => { if (searchValue == null) setInternalSearch(""); onSearchChange?.(""); }}>×</OpsPressable>}
      </div>
      <nav className={styles.sidebarNav} aria-label={labels.navigation}>
        {visibleSections.length ? visibleSections.map(section => <div key={section.id} className={styles.navSection}>
          {section.label && <OpsText kind="overline" className={styles.sectionLabel}>{section.label}</OpsText>}
          {section.entries.map(entry => <EntryButton key={entry.id} entry={entry} active={entry.id === (activeEntryId ?? internalActive)} onNavigate={select} variant="email" />)}
        </div>) : <div className={styles.emptyNavigation}>{labels.emptySearch}</div>}
      </nav>
    </aside>
  );
}

/** OpsCards showcase sidebar: feature modules, completion indicators, and quick jumps. */
export function OpsCardsSidebarNavigation({ title, sections, quickLinks = [], activeEntryId, completedEntryIds = [], labels, theme, onNavigate }: OpsCardsSidebarNavigationProps): JSX.Element {
  const [internalActive, setInternalActive] = useState(activeEntryId ?? "");
  const select = (entry: NavigationEntry) => { if (activeEntryId == null) setInternalActive(entry.id); onNavigate?.(entry); };
  const selectedId = activeEntryId ?? internalActive;
  return (
    <aside className={`${styles.sidebar} ${styles.opsSidebar}`} style={themeVars(theme)}>
      <div className={styles.opsSidebarHeader}><OpsText kind="overline" className={styles.sectionLabel}>{labels.modules}</OpsText><OpsText kind="subheader" className={styles.opsSidebarTitle}>{title}</OpsText></div>
      <nav className={styles.sidebarNav} aria-label={labels.navigation}>
        {sections.map(section => <div key={section.id} className={styles.navSection}>
          {section.label && <OpsText kind="overline" className={styles.sectionLabel}>{section.label}</OpsText>}
          {section.entries.map(entry => <EntryButton key={entry.id} entry={entry} active={entry.id === selectedId} completed={completedEntryIds.includes(entry.id)} completedLabel={labels.completed} onNavigate={select} variant="ops" />)}
        </div>)}
      </nav>
      {quickLinks.length > 0 && <div className={styles.quickLinks}>
        <OpsText kind="overline" className={styles.sectionLabel}>{labels.quickLinks}</OpsText>
        {quickLinks.map(entry => <EntryButton key={entry.id} entry={entry} active={entry.id === selectedId} onNavigate={select} variant="ops" />)}
      </div>}
    </aside>
  );
}

/** Product-modal title bar with optional context, record count, and close action. */
export function ProductModalTopNavigationBar({ title, count, subtitle, icon, labels, theme, onClose }: ProductModalTopNavigationBarProps): JSX.Element {
  const countLabel = count == null ? undefined : labels.countTemplate.replace("{count}", String(count));
  const defaultIcon: ReactNode = <Glyph name="products" />;
  return (
    <header className={styles.modalTopBar} style={themeVars(theme)}>
      <span className={styles.modalIcon}>{icon ?? defaultIcon}</span>
      <div className={styles.modalTitleGroup}>
        <OpsText kind="subheader" className={styles.modalTitle}>{title}</OpsText>
        {subtitle && <OpsText kind="secondary" className={styles.modalSubtitle}>{subtitle}</OpsText>}
      </div>
      {countLabel && <span className={styles.modalCount}>{countLabel}</span>}
      <OpsPressable type="button" className={styles.modalClose} aria-label={labels.close} title={labels.close} onClick={onClose}>×</OpsPressable>
    </header>
  );
}
