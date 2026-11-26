import { isValidElement, useEffect, useRef, useState } from "react";
import { FieldType } from "@simplishelf/polyform";
import { AddEditProductFieldType } from "@simplishelf/opscards";
import { showcaseConsole, type ConsoleLogItem } from "../utils/showcaseLogger";

const ENUM_TYPE_LABELS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(FieldType).map(([k, v]) => [v, `FieldType.${k}`])),
  ...Object.fromEntries(
    Object.entries(AddEditProductFieldType)
      .filter(([, v]) => !(Object.values(FieldType) as string[]).includes(v))
      .map(([k, v]) => [v, `AddEditProductFieldType.${k}`]),
  ),
};

function getReactElementName(element: React.ReactElement): string {
  const elType = element.type as any;
  const raw = elType?.displayName || elType?.name || elType?.type?.displayName || elType?.type?.name || (typeof elType === "string" ? elType : "Icon");
  return String(raw).replace(/SvgIcon$/, "");
}

export interface ShowcaseConsoleProps {
  onBackToPreview?: () => void;
}

function formatPrimitive(value: unknown, keyName?: string): { text: string; className: string } {
  if (value === null) return { text: "null", className: "devtools-val-null" };
  if (value === undefined) return { text: "undefined", className: "devtools-val-undefined" };
  if (isValidElement(value)) return { text: `<${getReactElementName(value)} />`, className: "devtools-val-element" };
  if (keyName === "type" && typeof value === "string" && ENUM_TYPE_LABELS[value]) {
    return { text: ENUM_TYPE_LABELS[value], className: "devtools-val-enum" };
  }
  if (typeof value === "string") return { text: `"${value}"`, className: "devtools-val-string" };
  if (typeof value === "number") return { text: String(value), className: "devtools-val-number" };
  if (typeof value === "boolean") return { text: String(value), className: "devtools-val-boolean" };
  if (typeof value === "symbol") return { text: String(value), className: "devtools-val-symbol" };
  if (typeof value === "function") return { text: `ƒ ${value.name || "anonymous"}()`, className: "devtools-val-function" };
  return { text: String(value), className: "devtools-val-other" };
}

function getObjectPreview(obj: Record<string, unknown> | unknown[]): string {
  if (Array.isArray(obj)) {
    const items = obj.slice(0, 3).map((item) => {
      if (isValidElement(item)) return `<${getReactElementName(item)} />`;
      if (typeof item === "object" && item !== null) return "{…}";
      return formatPrimitive(item).text;
    });
    const more = obj.length > 3 ? ", …" : "";
    return `Array(${obj.length}) [ ${items.join(", ")}${more} ]`;
  }

  const keys = Object.keys(obj);
  const previews = keys.slice(0, 4).map((k) => {
    const val = obj[k];
    if (isValidElement(val)) return `${k}: <${getReactElementName(val)} />`;
    if (typeof val === "object" && val !== null) {
      return Array.isArray(val) ? `${k}: Array(${val.length})` : `${k}: {…}`;
    }
    return `${k}: ${formatPrimitive(val, k).text}`;
  });
  const more = keys.length > 4 ? ", …" : "";
  return `{ ${previews.join(", ")}${more} }`;
}

export function JsonTreeNode({
  name,
  value,
  depth = 0,
}: {
  name?: string;
  value: unknown;
  depth?: number;
}): JSX.Element {
  const [expanded, setExpanded] = useState(false);

  const isObject = typeof value === "object" && value !== null && !isValidElement(value);
  const isArray = Array.isArray(value);

  if (!isObject) {
    const { text, className } = formatPrimitive(value, name);
    return (
      <div className="devtools-tree-leaf" style={{ paddingLeft: `${depth * 14}px` }}>
        {name !== undefined && <span className="devtools-tree-key">{name}: </span>}
        <span className={className}>{text}</span>
      </div>
    );
  }

  const entries = Object.entries(value as Record<string, unknown>);
  const preview = getObjectPreview(value as Record<string, unknown>);

  return (
    <div className={`devtools-tree-node ${expanded ? "expanded" : ""}`} style={{ paddingLeft: `${depth * 14}px` }}>
      <div
        className="devtools-tree-header"
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded((prev) => !prev);
          }
        }}
      >
        <span className={`devtools-tree-arrow ${expanded ? "expanded" : ""}`}>
          {expanded ? "▼" : "▶"}
        </span>
        {name !== undefined && <span className="devtools-tree-key">{name}: </span>}
        <span className="devtools-tree-summary">{preview}</span>
      </div>

      {expanded && (
        <div className="devtools-tree-children">
          {entries.length === 0 ? (
            <div className="devtools-tree-empty" style={{ paddingLeft: "14px" }}>
              {isArray ? "Empty Array []" : "Empty Object {}"}
            </div>
          ) : (
            entries.map(([childKey, childValue]) => (
              <JsonTreeNode
                key={childKey}
                name={childKey}
                value={childValue}
                depth={1}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}

function ConsoleRow({ item }: { item: ConsoleLogItem }): JSX.Element {
  const [copiedJson, setCopiedJson] = useState(false);
  const jsonPayload = item.args.find((arg) => typeof arg === "object" && arg !== null);

  const copyJson = async (): Promise<void> => {
    if (jsonPayload === undefined) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonPayload, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      setCopiedJson(false);
    }
  };

  return (
    <div className={`devtools-console-row devtools-console-row--${item.level}`}>
      <div className="devtools-row-gutter">
        {item.level === "error" && <span className="devtools-icon devtools-icon--error" title="Error">ⓧ</span>}
        {item.level === "warn" && <span className="devtools-icon devtools-icon--warn" title="Warning">⚠</span>}
        {item.level === "info" && <span className="devtools-icon devtools-icon--info" title="Info">ℹ</span>}
        {(item.level === "log" || item.level === "debug") && (
          <span className="devtools-icon devtools-icon--log">&gt;</span>
        )}
      </div>

      <div className="devtools-row-content">
        <div className="devtools-row-line">
          {item.args.map((arg, idx) => {
            if (typeof arg === "object" && arg !== null) {
              return <JsonTreeNode key={idx} value={arg} />;
            }
            if (typeof arg === "string") {
              return (
                <span key={idx} className="devtools-raw-string">
                  {arg}
                </span>
              );
            }
            const { text, className } = formatPrimitive(arg);
            return (
              <span key={idx} className={className}>
                {text}
              </span>
            );
          })}
        </div>
      </div>

      {jsonPayload !== undefined && (
        <button
          type="button"
          className="devtools-copy-json"
          onClick={() => void copyJson()}
          title="Copy this payload as formatted JSON"
          aria-label="Copy JSON payload"
        >
          {copiedJson ? "Copied" : "Copy JSON"}
        </button>
      )}

      <div className="devtools-row-time">{item.timestamp}</div>
    </div>
  );
}

export function ShowcaseConsole({ onBackToPreview }: ShowcaseConsoleProps): JSX.Element {
  const [logs, setLogs] = useState<ConsoleLogItem[]>(() => showcaseConsole.getLogs());
  const [filterText, setFilterText] = useState("");
  const [levelFilter, setLevelFilter] = useState<"all" | "errors" | "warnings" | "info" | "logs">("all");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return showcaseConsole.subscribe((updated) => {
      setLogs([...updated]);
    });
  }, []);

  useEffect(() => {
    // scroll to bottom on new log
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs.length]);

  const errorCount = logs.filter((l) => l.level === "error").length;
  const warnCount = logs.filter((l) => l.level === "warn").length;
  const infoCount = logs.filter((l) => l.level === "info").length;

  const filteredLogs = logs.filter((item) => {
    if (levelFilter === "errors" && item.level !== "error") return false;
    if (levelFilter === "warnings" && item.level !== "warn") return false;
    if (levelFilter === "info" && item.level !== "info") return false;
    if (levelFilter === "logs" && item.level !== "log" && item.level !== "debug") return false;

    if (filterText.trim()) {
      const q = filterText.toLowerCase();
      const stringified = JSON.stringify(item.args).toLowerCase();
      if (!stringified.includes(q)) return false;
    }

    return true;
  });

  return (
    <div className="devtools-console">
      {/* DevTools Toolbar */}
      <div className="devtools-toolbar">
        <button
          type="button"
          className="devtools-toolbar-btn"
          onClick={() => showcaseConsole.clear()}
          title="Clear console"
        >
          <span className="devtools-clear-icon">⊘</span>
        </button>

        <span className="devtools-toolbar-sep" />

        <div className="devtools-filter-input-wrap">
          <input
            type="text"
            className="devtools-filter-input"
            placeholder="Filter"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
          {filterText && (
            <button
              type="button"
              className="devtools-filter-clear"
              onClick={() => setFilterText("")}
              title="Clear filter"
            >
              ×
            </button>
          )}
        </div>

        <span className="devtools-toolbar-sep" />

        <div className="devtools-level-filters">
          <button
            type="button"
            className={`devtools-level-btn ${levelFilter === "all" ? "active" : ""}`}
            onClick={() => setLevelFilter("all")}
          >
            All ({logs.length})
          </button>
          <button
            type="button"
            className={`devtools-level-btn ${levelFilter === "errors" ? "active" : ""}`}
            onClick={() => setLevelFilter("errors")}
          >
            Errors ({errorCount})
          </button>
          <button
            type="button"
            className={`devtools-level-btn ${levelFilter === "warnings" ? "active" : ""}`}
            onClick={() => setLevelFilter("warnings")}
          >
            Warnings ({warnCount})
          </button>
          <button
            type="button"
            className={`devtools-level-btn ${levelFilter === "info" ? "active" : ""}`}
            onClick={() => setLevelFilter("info")}
          >
            Info ({infoCount})
          </button>
        </div>

        {onBackToPreview && (
          <button
            type="button"
            className="devtools-back-btn"
            onClick={onBackToPreview}
            title="Close console & return to Live Preview"
          >
            ✕ Close Console
          </button>
        )}
      </div>

      {/* DevTools Console Body */}
      <div className="devtools-body" ref={scrollRef}>
        {filteredLogs.length === 0 ? (
          <div className="devtools-empty">
            <span className="devtools-empty-prompt">&gt;</span>
            <span>
              {logs.length === 0
                ? "Console is empty. Product payloads appear here after you create or fill a product."
                : "No matching messages for current filter."}
            </span>
          </div>
        ) : (
          filteredLogs.map((item) => <ConsoleRow key={item.id} item={item} />)
        )}
      </div>
    </div>
  );
}
