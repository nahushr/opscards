import { OpsText } from "../Primitives/typography";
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
            <OpsText kind="inherit" component="span">Subject</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{subject || "No subject entered"}</OpsText>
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
          <OpsText kind="inherit" component="span" className="ops-email-preview__mark" aria-hidden="true">✉</OpsText>
          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{isHtmlPreview ? emptyTitle : "No plain-text fallback yet"}</OpsText>
          <OpsText kind="inherit" component="span">
            {isHtmlPreview
              ? emptyDescription
              : "Add plain-text content in the editor to preview how this email reads without HTML."}
          </OpsText>
        </div>
      )}
    </div>
  );
}

export default OpsEmailPreview;
