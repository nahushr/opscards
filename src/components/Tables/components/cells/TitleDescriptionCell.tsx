import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Tooltip from "@mui/material/Tooltip";
import { OpsModal } from "../../internal";
import { OpsPressable } from "../../../Primitives/inputs";
import type { SuperDataGridTitleDescriptionOptions } from "../../types";
import { toDisplayValue } from "../../utils/gridData";
import styles from "../../styles/predefined-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface TitleDescriptionCellProps {
  value: unknown;
  row: Readonly<Record<string, unknown>>;
  options?: SuperDataGridTitleDescriptionOptions;
}

function descriptionText(value: unknown, format: "text" | "html" = "text"): string {
  const text = toDisplayValue(value);
  if (!text || format !== "html") return text;

  // Preserve readable spacing when rich messages contain tables or block tags.
  // Render the markup as text only; message HTML must never be injected into a cell.
  const withSeparators = text
    .replace(/<(br|hr)\b[^>]*\/?\s*>/gi, " ")
    .replace(/<\/(td|th)\s*>/gi, " ")
    .replace(/<\/(p|div|li|tr|h[1-6]|section|article|blockquote|table|ul|ol)\s*>/gi, " ");
  const element = document.createElement("div");
  element.innerHTML = withSeparators;
  element.querySelectorAll("script,style").forEach((node) => node.remove());
  return (element.textContent ?? "").replace(/\s+/g, " ").trim();
}

export default function TitleDescriptionCell({
  value,
  row,
  options = {},
}: Readonly<TitleDescriptionCellProps>) {
  const cellLabels = useSuperDataGridLabels().cells;
  const labels = cellLabels.titleDescription;
  const [previewOpen, setPreviewOpen] = useState(false);
  const title = toDisplayValue(value);
  const description = options.descriptionField
    ? descriptionText(row[options.descriptionField], options.descriptionFormat)
    : "";
  const previewHtml = options.previewHtmlField
    ? toDisplayValue(row[options.previewHtmlField])
    : "";
  const sanitizedPreviewHtml = useMemo(
    () => DOMPurify.sanitize(previewHtml, { USE_PROFILES: { html: true } }),
    [previewHtml],
  );
  const previewDocument = useMemo(
    () => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>html{color-scheme:light}body{margin:0;padding:24px;color:#0f172a;font:14px/1.6 var(--ops-font-sans,Inter,Arial,sans-serif);overflow-wrap:anywhere}img,video{max-width:100%;height:auto}table{max-width:100%;border-collapse:collapse}a{color:#0e7490}</style></head><body>${sanitizedPreviewHtml}</body></html>`,
    [sanitizedPreviewHtml],
  );

  if (!title && !description && !previewHtml) {
    return <span className={styles.emptyValue}>{cellLabels.emptyValue}</span>;
  }

  return (
    <>
      <div className={styles.titleDescription}>
        <div className={styles.titleDescriptionHeading}>
          <span className={styles.titleDescriptionPrimary} title={title}>
            {title || cellLabels.emptyValue}
          </span>
          {previewHtml && (
            <OpsPressable
              aria-label={labels.previewButtonAriaTemplate.replace("{title}", title || labels.untitledMessage)}
              className={styles.htmlPreviewTrigger}
              data-test-id="html-content-preview-open"
              onClick={(event) => {
                event.stopPropagation();
                setPreviewOpen(true);
              }}
              type="button"
            >
              <VisibilityOutlinedIcon aria-hidden="true" />
              <span>{options.previewButtonLabel ?? labels.previewButton}</span>
            </OpsPressable>
          )}
        </div>
        {description && !previewHtml && (
          <Tooltip title={description} placement="top-start">
            <span className={styles.titleDescriptionSecondary}>{description}</span>
          </Tooltip>
        )}
      </div>
      {previewHtml && (
        <OpsModal
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title={title || labels.emptyPreviewTitle}
          subtitle={options.previewDialogSubtitle ?? labels.previewDialogSubtitle}
          maxWidth="lg"
          dataTestId="html-content-preview-modal"
          closeButtonTestId="html-content-preview-close"
          closeButtonLabel={labels.closeButtonLabel}
          classNames={{
            paper: styles.htmlPreviewDialog,
            content: styles.htmlPreviewDialogContent,
          }}
        >
          <iframe
            className={styles.htmlPreviewFrame}
            data-test-id="html-content-preview-frame"
            sandbox=""
            srcDoc={previewDocument}
            title={labels.renderedMessageTitleTemplate.replace("{title}", title || labels.untitledMessage)}
          />
        </OpsModal>
      )}
    </>
  );
}
