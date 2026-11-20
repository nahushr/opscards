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
  title?: string;
  showCopyButton?: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

type JsonNodeProps = {
  label: string;
  value: unknown;
  depth: number;
  expandAll: boolean | null;
  root?: boolean;
};

const JsonNode = ({
  label,
  value,
  depth,
  expandAll,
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
        open={expandAll ?? root}
      >
        <summary className={styles.summary}>
          <span className={styles.chevron} aria-hidden="true" />
          <OpsText kind="inherit" component="span" className={styles.key}>{label}</OpsText>
          <OpsText kind="inherit" component="span" className={`${styles.typeBadge} ${isArray ? styles.typeArray : styles.typeObject}`}>
            {isArray ? "Array" : "Object"}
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
            />
          )) : (
            <div className={styles.empty}>No entries</div>
          )}
        </div>
      </details>
    );
  }

  const valueType = value === null
    ? "null"
    : value === undefined
      ? "undefined"
      : typeof value;
  const typeClassName = valueType === "boolean"
    ? styles.typeBoolean
    : valueType === "number"
      ? styles.typeNumber
      : valueType === "null" || valueType === "undefined"
        ? styles.typeNull
        : styles.typeString;

  return (
    <div className={styles.leaf}>
      <OpsText kind="inherit" component="span" className={styles.key}>{label}</OpsText>
      <OpsText kind="inherit" component="span" className={`${styles.value} ${valueType === "boolean" ? styles.booleanValue : ""}`}>
        {value === null ? "null" : value === undefined ? "undefined" : String(value)}
      </OpsText>
      <OpsText kind="inherit" component="span" className={`${styles.typeBadge} ${typeClassName}`}>{valueType}</OpsText>
    </div>
  );
};

/** Package-owned expandable JSON tree for grid cell details. */
export function TableAsJson({
  data,
  title,
  showCopyButton = true,
}: Readonly<TableAsJsonProps>) {
  const [copied, setCopied] = useState(false);
  const [expandAll, setExpandAll] = useState<boolean | null>(null);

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
    <section className={styles.root} aria-label={title ?? "JSON data"}>
      <header className={styles.header}>
        <div className={styles.heading}>
          {title && <OpsText kind="heading" component="h3" className={styles.title}>{title}</OpsText>}
          <OpsText kind="inherit" component="span" className={styles.subtitle}>Explore fields and nested values</OpsText>
        </div>
        <div className={styles.controls}>
          <AppButton
            className={styles.controlButton}
            variant="outlined"
            color="success"
            size="small"
            type="button"
            onClick={() => setExpandAll(true)}
            aria-label="Expand all fields"
            data-test-id="json-tree-expand-all"
            startIcon={<UnfoldMoreOutlinedIcon />}
          >
            Expand all
          </AppButton>
          <AppButton
            className={styles.controlButton}
            variant="outlined"
            color="success"
            size="small"
            type="button"
            onClick={() => setExpandAll(false)}
            aria-label="Collapse all fields"
            data-test-id="json-tree-collapse-all"
            startIcon={<UnfoldLessOutlinedIcon />}
          >
            Collapse all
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
              {copied ? "Copied" : "Copy JSON"}
            </AppButton>
          )}
        </div>
      </header>
      <div className={styles.tree}>
        <JsonNode
          label="Root"
          value={data}
          depth={0}
          expandAll={expandAll}
          root
        />
      </div>
    </section>
  );
}

export default TableAsJson;
