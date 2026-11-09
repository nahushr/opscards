export interface OpsEmailPreviewProps {
  title: string;
  subject: string;
  html?: string;
  plainText?: string;
  format?: "html" | "text";
  idPrefix?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

const completeHtmlDocument = (html: string): string =>
  /<html[\s>]/i.test(html)
    ? html
    : `<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body>${html}</body></html>`;

/** Sandboxed email rendering surface with a styled subject line and empty state. */
export function OpsEmailPreview({
  title,
  subject,
  html,
  plainText,
  format = "html",
  idPrefix,
  emptyTitle = "Your message preview will appear here",
  emptyDescription = "Add preview values, then render the message to inspect its layout.",
  className,
}: OpsEmailPreviewProps) {
  const previewContent = format === "html" ? html?.trim() : plainText?.trim();
  const isHtmlPreview = format === "html";

  return (
    <div
      aria-labelledby={idPrefix ? `${idPrefix}-tab-${format}` : undefined}
      className={["ops-email-preview", className].filter(Boolean).join(" ")}
      id={idPrefix ? `${idPrefix}-panel` : undefined}
      role="tabpanel"
      tabIndex={0}
    >
      {previewContent ? (
        <>
          <div className="ops-email-preview__subject">
            <span>Subject</span>
            <strong>{subject || "No subject entered"}</strong>
          </div>
          {isHtmlPreview ? (
            <iframe
              className="ops-email-preview__frame"
              title={title}
              srcDoc={completeHtmlDocument(html ?? "")}
              sandbox=""
            />
          ) : (
            <pre className="ops-email-preview__plain-text" aria-label="Plain-text email preview">
              {plainText}
            </pre>
          )}
        </>
      ) : (
        <div className="ops-email-preview__empty">
          <span className="ops-email-preview__mark" aria-hidden="true">✉</span>
          <strong>{isHtmlPreview ? emptyTitle : "No plain-text fallback yet"}</strong>
          <span>
            {isHtmlPreview
              ? emptyDescription
              : "Add plain-text content in the editor to preview how this email reads without HTML."}
          </span>
        </div>
      )}
    </div>
  );
}

export default OpsEmailPreview;
