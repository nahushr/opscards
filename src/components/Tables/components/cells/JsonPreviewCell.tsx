import { useMemo, useState } from "react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { OpsModal } from "../../internal";
import { AppButton, OpsPressable } from "../../../Primitives/inputs";
import type { SuperDataGridJsonOptions } from "../../types";
import { toDisplayValue } from "../../utils/gridData";
import styles from "../../styles/predefined-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface JsonPreviewCellProps {
  value: unknown;
  field?: string;
  options?: SuperDataGridJsonOptions;
}

function formatJson(value: unknown): string {
  try {
    if (typeof value === "string") {
      try {
        return JSON.stringify(JSON.parse(value), null, 2);
      } catch {
        return JSON.stringify(value, null, 2);
      }
    }
    return JSON.stringify(value, null, 2) ?? toDisplayValue(value);
  } catch {
    return toDisplayValue(value);
  }
}

function compactJson(value: unknown): string {
  try {
    if (typeof value === "string") {
      try {
        return JSON.stringify(JSON.parse(value));
      } catch {
        return value;
      }
    }
    return JSON.stringify(value) ?? toDisplayValue(value);
  } catch {
    return toDisplayValue(value);
  }
}

export default function JsonPreviewCell({
  value,
  field,
  options = {},
}: Readonly<JsonPreviewCellProps>) {
  const [open, setOpen] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const labels = useSuperDataGridLabels().cells;
  const columnName = field ?? options.fieldFallback ?? labels.jsonPreview.fieldFallback;
  const formatted = useMemo(() => formatJson(value), [value]);
  const compact = compactJson(value);
  const maxPreviewLength = options.maxPreviewLength ?? 88;
  const preview = compact.length > maxPreviewLength
    ? `${compact.slice(0, maxPreviewLength).trimEnd()}…`
    : compact;

  if (value == null) return <span className={styles.emptyValue}>{labels.emptyValue}</span>;

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopyMessage(labels.jsonPreview.copied);
    } catch {
      setCopyMessage(labels.jsonPreview.clipboardUnavailable);
    }
  };

  return (
    <>
      <OpsPressable
        aria-label={labels.jsonPreview.openTemplate.replace("{field}", columnName)}
        className={styles.jsonPreviewButton}
        onClick={(event) => {
          event.stopPropagation();
          setCopyMessage("");
          setOpen(true);
        }}
        type="button"
      >
        <span className={styles.jsonPreviewText}>{preview}</span>
      </OpsPressable>
      <OpsModal
        onClose={() => setOpen(false)}
        open={open}
        maxWidth="sm"
        title={labels.jsonPreview.title}
        closeButtonLabel={labels.jsonPreview.close}
        actions={(
          <>
            <span aria-live="polite" className={styles.copiedMessage}>
              {copyMessage}
            </span>
            <AppButton
              data-test-id="copy-json-preview"
              onClick={() => void copyJson()}
              startIcon={<ContentCopyIcon />}
              variant="outlined"
              color="inherit"
            >
              {labels.jsonPreview.copy}
            </AppButton>
            <AppButton onClick={() => setOpen(false)} variant="contained" color="success">
              {labels.jsonPreview.close}
            </AppButton>
          </>
        )}
      >
        <pre className={styles.jsonBlock}>{formatted}</pre>
      </OpsModal>
    </>
  );
}
