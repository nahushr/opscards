import { useMemo, useState, type MouseEvent } from "react";
import { BlueButton } from "@simplishelf/polyform/buttons";
import DOMPurify from "dompurify";
import { GridChip, OpsModal, AppPaper } from "../../internal";
import styles from "../../styles/resource-cells.module.css";
import type { SuperDataGridLabels } from "../../types";

type ProductGridHtmlChipLabels = SuperDataGridLabels["cells"]["productHtml"];

export interface ProductGridHtmlChipProps {
  label: string;
  title: string;
  subtitle?: string;
  extractTitleFromHtml?: boolean;
  html?: string;
  testId: string;
  appearance?: "chip" | "link";
  labels: ProductGridHtmlChipLabels;
  tone?: "green" | "amber";
}

/**
 * Compact grid chip/link that opens sanitized HTML in a standard OpsCards modal.
 */
export function ProductGridHtmlChip({
  label,
  title,
  subtitle,
  extractTitleFromHtml = false,
  html,
  testId,
  appearance = "chip",
  labels,
  tone = "green",
}: Readonly<ProductGridHtmlChipProps>): JSX.Element {
  const [open, setOpen] = useState(false);
  const content = html?.trim() ?? "";
  const hasContent = content.length > 0;
  const safeContent = useMemo(() => DOMPurify.sanitize(content), [content]);

  const policyContent = useMemo(() => {
    if (!extractTitleFromHtml || !safeContent || typeof DOMParser === "undefined") {
      return { heading: "", html: safeContent };
    }

    const doc = new DOMParser().parseFromString(safeContent, "text/html");
    const headingElement = doc.body.querySelector("h1, h2, h3, h4, h5, h6");
    const heading = headingElement?.textContent?.trim() ?? "";
    headingElement?.remove();

    return {
      heading,
      html: doc.body.innerHTML.trim() || (heading ? "" : safeContent),
    };
  }, [extractTitleFromHtml, safeContent]);

  const modalTitle = policyContent.heading || title;

  const openContent = (event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    if (hasContent) setOpen(true);
  };

  return (
    <>
      {appearance === "link" ? (
        <BlueButton
          type="button"
          variant="text"
          size="small"
          disabled={!hasContent}
          onClick={openContent}
          className={styles.htmlLink}
          data-test-id={testId}
          aria-label={hasContent ? label : labels.unavailableTemplate.replace("{title}", title)}
        >
          {label} <span aria-hidden="true">↗</span>
        </BlueButton>
      ) : (
        <GridChip
          kind="label"
          label={(
            <span className={styles.policyChipContent}>
              <span>{hasContent ? label : `${label} · ${labels.emptyValue}`}</span>
              <span className={styles.policyOpenIcon} aria-hidden="true">↗</span>
            </span>
          )}
          size="medium"
          tone={tone}
          variant={hasContent ? "soft" : "solid"}
          leadingIcon={(
            <span
              className={styles.policyIcon}
              style={{
                color: tone === "amber" ? "#9a681c" : "#28734e",
                background: tone === "amber" ? "#fbf0d9" : "#e8f3e9",
              }}
            >
              {tone === "amber" ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              )}
            </span>
          )}
          disabled={!hasContent}
          onClick={hasContent ? openContent : undefined}
          className={styles.htmlChip}
          style={{
            minHeight: 44,
            padding: "8px 16px",
            borderRadius: 12,
            borderColor: tone === "amber" ? "#ead7a9" : "#b9d8c0",
            backgroundColor: tone === "amber" ? "#fff8e9" : "#f0f8f1",
            color: tone === "amber" ? "#84540d" : "#17613f",
          }}
          testId={testId}
          aria-label={hasContent ? labels.openTemplate.replace("{title}", title) : labels.unavailableTemplate.replace("{title}", title)}
        />
      )}
      <OpsModal
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
        title={modalTitle}
        subtitle={subtitle ?? labels.modalSubtitle}
        closeButtonLabel={labels.closeTemplate.replace("{title}", modalTitle)}
        dataTestId={`${testId}-dialog`}
      >
        {policyContent.html ? (
          <AppPaper component="section" elevation={0} sx={{ p: 2, border: "1px solid #dfe9e2", borderRadius: 2 }}>
            <strong>{labels.description}</strong>
            <div
              className={styles.htmlContent}
              dangerouslySetInnerHTML={{ __html: policyContent.html }}
            />
          </AppPaper>
        ) : (
          <p className={styles.htmlContent}>
            {labels.emptyDescription}
          </p>
        )}
      </OpsModal>
    </>
  );
}

export default ProductGridHtmlChip;
