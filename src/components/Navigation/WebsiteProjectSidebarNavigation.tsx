import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import styles from "../../styles/navigation.module.scss";

export interface WebsiteProjectSidebarNavigationData {
  folders: readonly string[];
  files: readonly { path: string }[];
}

export interface WebsiteProjectSidebarNavigationIcons {
  folder?: ReactNode;
  folderOpen?: ReactNode;
  file?: ReactNode;
}

export interface WebsiteProjectSidebarNavigationAction {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

export interface WebsiteProjectSidebarNavigationProps {
  data: WebsiteProjectSidebarNavigationData;
  labels: { title: string; navigation: string; empty: string; eyebrow?: string };
  selectedPath: string | null;
  onSelect: (path: string) => void;
  defaultExpandedFolders?: readonly string[];
  expandedFolders?: readonly string[];
  selectedFolderPath?: string | null;
  onSelectFolder?: (path: string) => void;
  onToggleFolder?: (path: string) => void;
  actions?: readonly WebsiteProjectSidebarNavigationAction[];
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  showFileCount?: boolean;
  disabled?: boolean;
  maxHeight?: number | string;
  icons?: WebsiteProjectSidebarNavigationIcons;
}

interface ProjectTreeEntry {
  path: string;
  name: string;
  kind: "folder" | "file";
  children: ProjectTreeEntry[];
}

interface MutableProjectTreeEntry extends Omit<ProjectTreeEntry, "children"> {
  children: Map<string, MutableProjectTreeEntry>;
}

const normalizePath = (path: string): string =>
  path.replace(/\\/g, "/").split("/").filter(Boolean).join("/");

const buildProjectTree = (data: WebsiteProjectSidebarNavigationData): ProjectTreeEntry[] => {
  const root = new Map<string, MutableProjectTreeEntry>();

  const addPath = (rawPath: string, kind: ProjectTreeEntry["kind"]): void => {
    const path = normalizePath(rawPath);
    if (!path) return;
    const segments = path.split("/");
    let siblings = root;
    let currentPath = "";

    segments.forEach((name, index) => {
      currentPath = currentPath ? `${currentPath}/${name}` : name;
      const isFinal = index === segments.length - 1;
      const entryKind = isFinal ? kind : "folder";
      let entry = siblings.get(name);
      if (!entry) {
        entry = { path: currentPath, name, kind: entryKind, children: new Map() };
        siblings.set(name, entry);
      } else if (isFinal) {
        entry.kind = entryKind;
      }
      siblings = entry.children;
    });
  };

  data.folders.forEach((folder) => addPath(folder, "folder"));
  data.files.forEach((file) => addPath(file.path, "file"));

  const sortEntries = (entries: Iterable<MutableProjectTreeEntry>): ProjectTreeEntry[] =>
    [...entries]
      .sort((left, right) => {
        if (left.kind !== right.kind) return left.kind === "folder" ? -1 : 1;
        return left.name.localeCompare(right.name, undefined, { numeric: true, sensitivity: "base" });
      })
      .map((entry) => ({
        path: entry.path,
        name: entry.name,
        kind: entry.kind,
        children: sortEntries(entry.children.values()),
      }));

  return sortEntries(root.values());
};

function FolderGlyph({ open }: { open: boolean }): JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      {open ? (
        <path d="M2.5 5.5a2 2 0 0 1 2-2h3l1.7 1.8h6.3a2 2 0 0 1 2 2v7.2a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2V5.5Z" />
      ) : (
        <path d="M2.5 5.7a2 2 0 0 1 2-2h3l1.7 1.8h6.3a2 2 0 0 1 2 2v6.8a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2V5.7Z" />
      )}
      {open && <path d="M3.3 8h13.4" />}
    </svg>
  );
}

function FileGlyph({ name }: { name: string }): JSX.Element {
  const extension = name.includes(".") ? name.split(".").pop()?.slice(0, 3).toUpperCase() : "FILE";
  return <span className={styles.websiteProjectFileGlyph} aria-hidden="true">{extension}</span>;
}

/** File-tree navigation extracted as a compact, host-controlled website project sidebar. */
export function WebsiteProjectSidebarNavigation({
  data,
  labels,
  selectedPath,
  onSelect,
  defaultExpandedFolders = [],
  expandedFolders: controlledExpandedFolders,
  selectedFolderPath = null,
  onSelectFolder,
  onToggleFolder,
  actions,
  children,
  footer,
  className,
  showFileCount = true,
  disabled = false,
  maxHeight = "min(68vh, 640px)",
  icons,
}: Readonly<WebsiteProjectSidebarNavigationProps>): JSX.Element {
  const [internalExpandedFolders, setInternalExpandedFolders] = useState<Set<string>>(
    () => new Set(defaultExpandedFolders.map(normalizePath)),
  );
  const expandedFolders = controlledExpandedFolders
    ? new Set(controlledExpandedFolders.map(normalizePath))
    : internalExpandedFolders;
  const entries = useMemo(() => buildProjectTree(data), [data]);

  const toggleFolder = (path: string): void => {
    onSelectFolder?.(path);
    if (onToggleFolder) {
      onToggleFolder(path);
      return;
    }
    setInternalExpandedFolders((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const renderEntries = (items: readonly ProjectTreeEntry[], depth = 1): JSX.Element[] =>
    items.map((entry) => {
      const isFolder = entry.kind === "folder";
      const isExpanded = isFolder && expandedFolders.has(entry.path);
      const isSelected = isFolder ? entry.path === selectedFolderPath : entry.path === selectedPath;
      return (
        <div className={styles.websiteProjectTreeNode} key={`${entry.kind}:${entry.path}`}>
          <button
            type="button"
            role="treeitem"
            aria-level={depth}
            aria-expanded={isFolder ? isExpanded : undefined}
            aria-selected={isSelected}
            aria-label={isFolder ? `Folder ${entry.path}, ${isExpanded ? "expanded" : "collapsed"}` : `File ${entry.path}`}
            className={`${styles.websiteProjectTreeItem} ${isSelected ? styles.websiteProjectTreeItemSelected : ""}`}
            disabled={disabled}
            onClick={() => isFolder ? toggleFolder(entry.path) : onSelect(entry.path)}
            data-testid={`website-project-sidebar-${entry.kind}-${entry.path.replace(/\//g, "-")}`}
          >
            <span className={styles.websiteProjectTreeIndent} style={{ width: `${(depth - 1) * 15}px` } as CSSProperties} />
            <span className={styles.websiteProjectTreeIcon} aria-hidden="true">
              {isFolder
                ? (isExpanded ? icons?.folderOpen : icons?.folder) ?? <FolderGlyph open={isExpanded} />
                : icons?.file ?? <FileGlyph name={entry.name} />}
            </span>
            <span className={styles.websiteProjectTreeName}>{entry.name}</span>
            {isFolder && <span className={`${styles.websiteProjectTreeChevron} ${isExpanded ? styles.websiteProjectTreeChevronOpen : ""}`} aria-hidden="true" />}
          </button>
          {isFolder && isExpanded && entry.children.length > 0 && (
            <div className={styles.websiteProjectTreeChildren} role="group" aria-label={`${entry.name} files`}>
              {renderEntries(entry.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });

  return (
    <aside className={`${styles.websiteProjectSidebar}${className ? ` ${className}` : ""}`} aria-label={labels.navigation} style={{ maxHeight }}>
      <header className={styles.websiteProjectSidebarHeader}>
        <div className={styles.websiteProjectSidebarHeading}>
          {labels.eyebrow && <span className={styles.websiteProjectSidebarEyebrow}>{labels.eyebrow}</span>}
          <h2 className={styles.websiteProjectSidebarTitle}>{labels.title}</h2>
        </div>
        <div className={styles.websiteProjectSidebarHeaderEnd}>
          {showFileCount && <span className={styles.websiteProjectSidebarCount}>{data.files.length} files</span>}
          {actions && actions.length > 0 && (
            <div className={styles.websiteProjectSidebarActions} role="toolbar" aria-label="Project file actions">
              {actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  className={styles.websiteProjectSidebarAction}
                  aria-label={action.label}
                  title={action.label}
                  disabled={disabled || action.disabled}
                  data-testid={`website-project-sidebar-action-${action.id}`}
                  data-test-id={`website-project-${action.id}`}
                  onClick={action.onClick}
                >
                  {action.icon}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>
      {children ? (
        <div className={styles.websiteProjectSidebarCustomBody}>{children}</div>
      ) : entries.length > 0 ? (
        <div className={styles.websiteProjectTree} role="tree" aria-label={labels.navigation}>
          {renderEntries(entries)}
        </div>
      ) : (
        <p className={styles.websiteProjectSidebarEmpty}>{labels.empty}</p>
      )}
      {footer && <footer className={styles.websiteProjectSidebarFooter}>{footer}</footer>}
    </aside>
  );
}

export default WebsiteProjectSidebarNavigation;
