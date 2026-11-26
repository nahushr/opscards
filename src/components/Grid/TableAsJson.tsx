import { useState } from "react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import UnfoldLessOutlinedIcon from "@mui/icons-material/UnfoldLessOutlined";
import UnfoldMoreOutlinedIcon from "@mui/icons-material/UnfoldMoreOutlined";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface TableAsJsonProps {
  data: unknown;
  title?: string | null;
  subtitle?: string | null;
  labels?: Partial<TableAsJsonLabels>;
  showCopyButton?: boolean;
  card?: boolean;
  showHeader?: boolean;
  defaultExpandRoot?: boolean;
  className?: string;
}

/** Complete caller-owned copy and type labels for the expandable JSON tree. */
export interface TableAsJsonLabels {
  arrayType: string;
  objectType: string;
  emptyEntries: string;
  nullValue: string;
  undefinedValue: string;
  booleanType: string;
  numberType: string;
  nullType: string;
  undefinedType: string;
  stringType: string;
  rootLabel: string;
  subtitle: string;
  expandAll: string;
  collapseAll: string;
  copyJson: string;
  copied: string;
  expandAllAriaLabel: string;
  collapseAllAriaLabel: string;
}

export const DEFAULT_TABLE_AS_JSON_LABELS: TableAsJsonLabels = {
  arrayType: "Array",
  objectType: "Object",
  emptyEntries: "No entries",
  nullValue: "null",
  undefinedValue: "undefined",
  booleanType: "boolean",
  numberType: "number",
  nullType: "null",
  undefinedType: "undefined",
  stringType: "string",
  rootLabel: "Root",
  subtitle: "Explore fields and nested values",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  copyJson: "Copy JSON",
  copied: "Copied",
  expandAllAriaLabel: "Expand all fields",
  collapseAllAriaLabel: "Collapse all fields",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

type JsonNodeProps = {
  label: string;
  value: unknown;
  depth: number;
  expandAll: boolean | null;
  defaultExpandRoot?: boolean;
  labels: TableAsJsonLabels;
  root?: boolean;
};

const JsonNode = ({
  label,
  value,
  depth,
  expandAll,
  defaultExpandRoot = true,
  labels,
  root = false,
}: JsonNodeProps) => {
  const entries = Array.isArray(value)
    ? value.map((item, index) => [`[${index}]`, item] as const)
    : isRecord(value)
      ? Object.entries(value)
      : null;

  if (entries != null) {
    const isArray = Array.isArray(value);

    return (
      <details
        className={`${styles.node} ${root ? styles.rootNode : ""}`}
        open={expandAll ?? (root ? defaultExpandRoot : false)}
      >
        <summary className={styles.summary}>
          <span className={styles.chevron} aria-hidden="true" />
          <OpsText kind="inherit" component="span" className={styles.key}>{label}</OpsText>
          <OpsText kind="inherit" component="span" className={`${styles.typeBadge} ${isArray ? styles.typeArray : styles.typeObject}`}>
            {isArray ? labels.arrayType : labels.objectType}
            <OpsText kind="inherit" component="span" className={styles.count}>{entries.length}</OpsText>
          </OpsText>
        </summary>
        <div className={`${styles.children} ${depth === 0 ? styles.rootChildren : ""}`}>
          {entries.length > 0 ? entries.map(([childLabel, childValue]) => (
            <JsonNode
              key={childLabel}
              label={childLabel}
              value={childValue}
              depth={depth + 1}
              expandAll={expandAll}
              labels={labels}
            />
          )) : (
            <div className={styles.empty}>{labels.emptyEntries}</div>
          )}
        </div>
      </details>
    );
  }

  const valueType = value === null
    ? labels.nullType
    : value === undefined
      ? labels.undefinedType
      : typeof value === "boolean"
        ? labels.booleanType
        : typeof value === "number"
          ? labels.numberType
          : typeof value === "string"
            ? labels.stringType
            : typeof value;
  const typeClassName = valueType === labels.booleanType
    ? styles.typeBoolean
    : valueType === labels.numberType
      ? styles.typeNumber
      : valueType === labels.nullType || valueType === labels.undefinedType
        ? styles.typeNull
        : styles.typeString;

  const displayValue = value === null
    ? labels.nullValue
    : value === undefined
      ? labels.undefinedValue
      : typeof value === "function"
        ? `ƒ ${(value as Function).name || "fn"}()`
        : String(value);

  return (
    <div className={styles.leaf}>
      <OpsText kind="inherit" component="span" className={styles.key}>{label}</OpsText>
      <OpsText kind="inherit" component="span" className={`${styles.value} ${valueType === labels.booleanType ? styles.booleanValue : ""}`}>
        {displayValue}
      </OpsText>
      <OpsText kind="inherit" component="span" className={`${styles.typeBadge} ${typeClassName}`}>{valueType}</OpsText>
    </div>
  );
};

/** Package-owned expandable JSON tree for grid cell details. */
export function TableAsJson({
  data,
  title,
  subtitle,
  labels: customLabels,
  showCopyButton = true,
  card = true,
  showHeader = true,
  defaultExpandRoot = true,
  className,
}: Readonly<TableAsJsonProps>) {
  const labels: TableAsJsonLabels = {
    ...DEFAULT_TABLE_AS_JSON_LABELS,
    ...customLabels,
  };
  const [copied, setCopied] = useState(false);
  const [expandAll, setExpandAll] = useState<boolean | null>(null);

  const resolvedTitle = title !== undefined ? (title ?? "") : (card ? "Payload details" : "");
  const resolvedSubtitle = subtitle !== undefined ? (subtitle ?? "") : (resolvedTitle ? labels.subtitle : "");
  const hasHeading = Boolean(resolvedTitle || resolvedSubtitle);

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      className={`${styles.root} ${card ? "" : styles.rootBorderless} ${className ?? ""}`.trim()}
      aria-label={resolvedTitle || "JSON Tree"}
    >
      {showHeader && (
        <header className={`${styles.header} ${hasHeading ? "" : styles.headerNoHeading}`}>
          {hasHeading && (
            <div className={styles.heading}>
              {resolvedTitle && <OpsText kind="heading" component="h3" className={styles.title}>{resolvedTitle}</OpsText>}
              {resolvedSubtitle && <OpsText kind="inherit" component="span" className={styles.subtitle}>{resolvedSubtitle}</OpsText>}
            </div>
          )}
          <div className={styles.controls}>
            <AppButton
              className={styles.controlButton}
              variant="outlined"
              color="success"
              size="small"
              type="button"
              onClick={() => setExpandAll(true)}
              aria-label={labels.expandAllAriaLabel}
              data-test-id="json-tree-expand-all"
              startIcon={<UnfoldMoreOutlinedIcon />}
            >
              {labels.expandAll}
            </AppButton>
            <AppButton
              className={styles.controlButton}
              variant="outlined"
              color="success"
              size="small"
              type="button"
              onClick={() => setExpandAll(false)}
              aria-label={labels.collapseAllAriaLabel}
              data-test-id="json-tree-collapse-all"
              startIcon={<UnfoldLessOutlinedIcon />}
            >
              {labels.collapseAll}
            </AppButton>
            {showCopyButton && (
              <AppButton
                className={styles.copyButton}
                variant="contained"
                color="success"
                size="small"
                type="button"
                onClick={() => void copyJson()}
                data-test-id="json-tree-copy"
                startIcon={copied ? <CheckRoundedIcon /> : <ContentCopyOutlinedIcon />}
              >
                {copied ? labels.copied : labels.copyJson}
              </AppButton>
            )}
          </div>
        </header>
      )}
      <div className={styles.tree}>
        <JsonNode
          label={labels.rootLabel}
          value={data}
          depth={0}
          expandAll={expandAll}
          defaultExpandRoot={defaultExpandRoot}
          labels={labels}
          root
        />
      </div>
    </section>
  );
}

export default TableAsJson;
