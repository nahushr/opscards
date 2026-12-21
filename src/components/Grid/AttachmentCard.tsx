import React, { type CSSProperties, type ReactNode } from "react";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import FolderZipOutlinedIcon from "@mui/icons-material/FolderZipOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import styles from "../../styles/grid.module.scss";

export interface AttachmentItem {
  id?: string | number;
  fileName?: string;
  name?: string;
  title?: string;
  resourceName?: string;
  originalName?: string;
  key?: string;
  url?: string;
  downloadUrl?: string;
  fileUrl?: string;
  resourceUrl?: string;
  href?: string;
  path?: string;
  value?: string;
  previewUrl?: string;
  thumbnailUrl?: string;
  fileType?: string;
  mimeType?: string;
  contentType?: string;
  type?: string;
  fileSize?: number | string;
  size?: number | string;
  uploadedAt?: string | number | Date;
  date?: string | number | Date;
  uploadedBy?: string;
  author?: string;
  chipLabel?: string;
  [key: string]: unknown;
}

export interface AttachmentCardLabels {
  fallbackName?: string;
  download?: string;
  preview?: string;
  remove?: string;
  emptyText?: string;
  bytes?: string;
}

export type AttachmentCardVariant = "card" | "compact" | "row";
export type AttachmentCardsLayout = "grid" | "list" | "flex";

export interface AttachmentCardProps {
  /** Attachment data record or URL string */
  attachment?: AttachmentItem | string | unknown;
  /** Explicit filename override */
  name?: string;
  fileName?: string;
  /** File format or mime type */
  fileType?: string;
  mimeType?: string;
  /** File size in bytes or formatted string */
  fileSize?: number | string;
  size?: number | string;
  /** File URL for downloading */
  url?: string;
  downloadUrl?: string;
  previewUrl?: string;
  thumbnailUrl?: string;
  uploadedAt?: string | number | Date;
  uploadedBy?: string;
  /** Optional category/status chip rendered next to the file type badge */
  chipLabel?: string;
  /** Custom icon override */
  icon?: ReactNode;
  /** Layout visual variant */
  variant?: AttachmentCardVariant;
  /** Custom labels */
  labels?: AttachmentCardLabels;
  /** Locale for numeric/date formatting */
  locale?: string;
  /** Download action callback */
  onDownload?: (item: AttachmentItem) => void;
  /** Optional preview callback */
  onPreview?: (item: AttachmentItem) => void;
  /** Optional remove/delete callback */
  onRemove?: (item: AttachmentItem) => void;
  /** Disables action buttons */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

export interface AttachmentCardsProps {
  /** Array of attachment records or URLs */
  attachments?: readonly unknown[];
  /** Layout visual variant applied to each card */
  variant?: AttachmentCardVariant;
  /** Container layout: grid, list, or flex */
  layout?: AttachmentCardsLayout;
  /** Shared labels */
  labels?: AttachmentCardLabels;
  /** Locale for numeric/date formatting */
  locale?: string;
  /** Custom empty state content */
  emptyContent?: ReactNode;
  /** Download callback */
  onDownload?: (item: AttachmentItem, index: number) => void;
  /** Preview callback */
  onPreview?: (item: AttachmentItem, index: number) => void;
  /** Remove callback */
  onRemove?: (item: AttachmentItem, index: number) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

interface FileTheme {
  icon: ReactNode;
  badge: string;
  color: string;
  background: string;
  borderColor: string;
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;

const text = (record: Record<string, unknown>, fields: readonly string[]): string => {
  for (const field of fields) {
    const value = record[field];
    if (typeof value === "string" || typeof value === "number") {
      const result = String(value).trim();
      if (result) return result;
    }
  }
  return "";
};

const resolveDownloadUrl = (source: string, fileType: string): string => {
  if (!source || /^(?:data:|https?:|blob:|\/)/iu.test(source)) return source;
  return /^[A-Za-z0-9+/]+=*$/u.test(source)
    ? `data:${fileType || "application/octet-stream"};base64,${source}`
    : source;
};

/** Formats byte counts into human-readable strings (e.g. 240 KB, 1.4 MB). */
export const formatFileSize = (
  rawSize: number | string | undefined,
  locale = "en-US",
): string => {
  if (rawSize === undefined || rawSize === null || rawSize === "") return "";
  if (typeof rawSize === "string") {
    const trimmed = rawSize.trim();
    if (!/^\d+(?:\.\d+)?$/u.test(trimmed)) return trimmed;
    const num = Number(trimmed);
    if (!Number.isFinite(num)) return trimmed;
    rawSize = num;
  }
  if (typeof rawSize === "number" && Number.isFinite(rawSize)) {
    const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
    if (rawSize < 1024) return `${rawSize} B`;
    if (rawSize < 1024 * 1024) return `${formatter.format(rawSize / 1024)} KB`;
    if (rawSize < 1024 * 1024 * 1024) return `${formatter.format(rawSize / (1024 * 1024))} MB`;
    return `${formatter.format(rawSize / (1024 * 1024 * 1024))} GB`;
  }
  return "";
};

/** Determines the visual theme and appropriate icon from filename extension and MIME type. */
export const getFileTheme = (fileName: string, mimeType = ""): FileTheme => {
  const cleanName = fileName.split(/[?#]/u)[0] || "";
  const extension = (cleanName.split(".").pop() || "").toLowerCase();
  const mime = mimeType.toLowerCase();

  if (extension === "pdf" || mime.includes("pdf")) {
    return {
      icon: <PictureAsPdfOutlinedIcon />,
      badge: "PDF",
      color: "#dc2626",
      background: "#fef2f2",
      borderColor: "#fecaca",
    };
  }

  if (
    /^(?:png|jpe?g|gif|webp|svg|bmp|ico|tiff?)$/iu.test(extension) ||
    mime.startsWith("image/")
  ) {
    return {
      icon: <ImageOutlinedIcon />,
      badge: extension ? extension.toUpperCase() : "IMG",
      color: "#4f46e5",
      background: "#eef2ff",
      borderColor: "#c7d2fe",
    };
  }

  if (
    /^(?:xlsx?|csv|tsv|ods)$/iu.test(extension) ||
    mime.includes("spreadsheet") ||
    mime.includes("excel") ||
    mime.includes("csv")
  ) {
    return {
      icon: <TableChartOutlinedIcon />,
      badge: extension ? extension.toUpperCase() : "CSV",
      color: "#059669",
      background: "#ecfdf5",
      borderColor: "#a7f3d0",
    };
  }

  if (
    /^(?:zip|tar|gz|7z|rar|bz2|xz)$/iu.test(extension) ||
    mime.includes("zip") ||
    mime.includes("compressed") ||
    mime.includes("archive")
  ) {
    return {
      icon: <FolderZipOutlinedIcon />,
      badge: extension ? extension.toUpperCase() : "ZIP",
      color: "#d97706",
      background: "#fffbeb",
      borderColor: "#fde68a",
    };
  }

  if (
    /^(?:docx?|rtf|txt|odt|pages|md)$/iu.test(extension) ||
    mime.includes("document") ||
    mime.includes("word") ||
    mime.includes("text/plain")
  ) {
    return {
      icon: <DescriptionOutlinedIcon />,
      badge: extension ? extension.toUpperCase() : "DOC",
      color: "#0284c7",
      background: "#f0f9ff",
      borderColor: "#bae6fd",
    };
  }

  if (
    /^(?:json|xml|ya?ml|js|ts|tsx|jsx|html|css|py|sh)$/iu.test(extension) ||
    mime.includes("json") ||
    mime.includes("javascript") ||
    mime.includes("xml")
  ) {
    return {
      icon: <CodeOutlinedIcon />,
      badge: extension ? extension.toUpperCase() : "CODE",
      color: "#475569",
      background: "#f8fafc",
      borderColor: "#cbd5e1",
    };
  }

  return {
    icon: <AttachFileOutlinedIcon />,
    badge: extension ? extension.toUpperCase() : "FILE",
    color: "#0f766e",
    background: "#e9f7f2",
    borderColor: "#99f6e4",
  };
};

/**
 * Standalone operational AttachmentCard component.
 * Renders individual attachments with file-kind specific icons, badges, size formatting, and actions.
 */
export function AttachmentCard({
  attachment,
  name: directName,
  fileName: directFileName,
  fileType: directFileType,
  mimeType: directMimeType,
  fileSize: directFileSize,
  size: directSize,
  url: directUrl,
  downloadUrl: directDownloadUrl,
  previewUrl: directPreviewUrl,
  thumbnailUrl: directThumbnailUrl,
  uploadedAt: directUploadedAt,
  uploadedBy: directUploadedBy,
  icon: directIcon,
  variant = "card",
  labels,
  locale = "en-US",
  onDownload,
  onPreview,
  onRemove,
  chipLabel,
  disabled = false,
  className = "",
  style,
  testId = "attachment-card",
}: Readonly<AttachmentCardProps>): JSX.Element {
  // Support both raw string URL or object attachment
  const record = typeof attachment === "string"
    ? { url: attachment, name: attachment.split(/[\\/]/u).pop() }
    : asRecord(attachment) ?? {};

  const fileName =
    directFileName ||
    directName ||
    text(record, ["fileName", "filename", "name", "title", "resourceName", "originalName", "key"]) ||
    labels?.fallbackName ||
    "Attachment";

  const sourceUrl =
    directDownloadUrl ||
    directUrl ||
    text(record, ["url", "downloadUrl", "fileUrl", "resourceUrl", "href", "path", "value"]);

  const mimeType =
    directMimeType ||
    directFileType ||
    text(record, ["mimeType", "contentType", "fileType", "type"]);

  const rawSize = directFileSize ?? directSize ?? record.fileSize ?? record.size;
  const formattedSize = formatFileSize(rawSize as number | string | undefined, locale);

  const rawDate = directUploadedAt ?? record.uploadedAt ?? record.date ?? record.createdAt;
  const isValidDateInput = typeof rawDate === "string" || typeof rawDate === "number" || rawDate instanceof Date;
  const formattedDate = isValidDateInput
    ? new Date(rawDate as string | number | Date).toLocaleDateString(locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const uploader = directUploadedBy || text(record, ["uploadedBy", "author", "createdBy"]);
  const url = resolveDownloadUrl(sourceUrl, mimeType);
  const theme = getFileTheme(fileName, mimeType);
  const iconNode = directIcon ?? theme.icon;

  const itemPayload: AttachmentItem = {
    ...record,
    fileName,
    name: fileName,
    url,
    mimeType,
    fileSize: rawSize as number | string | undefined,
    previewUrl: (directPreviewUrl ?? record.previewUrl) as string | undefined,
    thumbnailUrl: (directThumbnailUrl ?? record.thumbnailUrl) as string | undefined,
  };

  const handleDownload = (e: React.MouseEvent) => {
    if (disabled) {
      e.preventDefault();
      return;
    }
    if (onDownload) {
      e.preventDefault();
      onDownload(itemPayload);
    }
  };

  const handlePreview = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!disabled && onPreview) {
      onPreview(itemPayload);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!disabled && onRemove) {
      onRemove(itemPayload);
    }
  };

  const variantClass =
    variant === "compact"
      ? styles.attachmentCardCompact
      : variant === "row"
        ? styles.attachmentCardRow
        : styles.attachmentCard;

  const downloadLabel = labels?.download ?? "Download";
  const previewLabel = labels?.preview ?? "Preview";
  const removeLabel = labels?.remove ?? "Remove";

  const resolvedChipLabel = chipLabel ?? (typeof record.chipLabel === "string" ? record.chipLabel : undefined);
  const metaParts: string[] = [];
  if (formattedSize) metaParts.push(formattedSize);
  if (formattedDate) metaParts.push(formattedDate);
  if (uploader) metaParts.push(`by ${uploader}`);

  return (
    <article
      className={`${styles.purchaseOrderResourceCard} ${variantClass} ${className}`.trim()}
      style={style}
      data-test-id={testId}
      aria-label={fileName}
    >
      {resolvedChipLabel && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 4 }}>
          <span
            className={styles.attachmentCardBadge}
            style={{
              color: "#087d70",
              backgroundColor: "#eaf7f1",
              border: "1px solid #cce6da",
            }}
          >
            {resolvedChipLabel}
          </span>
        </div>
      )}
      <div className={styles.attachmentCardHeader}>
        <div
          className={`${styles.purchaseOrderResourceAttachmentIcon} ${styles.attachmentCardIconWrap}`}
          style={{
            color: theme.color,
            backgroundColor: theme.background,
            borderColor: theme.borderColor,
          }}
          aria-hidden="true"
        >
          {iconNode}
        </div>

        <div className={`${styles.purchaseOrderResourceAttachmentCopy} ${styles.attachmentCardInfo}`}>
          <div className={styles.attachmentCardTitleRow}>
            <strong className={styles.attachmentCardName} title={fileName}>
              {fileName}
            </strong>
            <span
              className={styles.attachmentCardBadge}
              style={{
                color: theme.color,
                backgroundColor: theme.background,
              }}
            >
              {theme.badge}
            </span>
          </div>

          <div className={styles.attachmentCardMeta}>
            {metaParts.map((part, index) => (
              <React.Fragment key={part}>
                {index > 0 && <span className={styles.attachmentCardMetaDot}>•</span>}
                <span>{part}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.attachmentCardActions}>
        <div className={styles.attachmentCardActionGroup}>
          {url || onDownload ? (
            <a
              className={`${styles.purchaseOrderResourceDownload} ${styles.attachmentCardActionBtn}`}
              href={url || "#"}
              download={fileName}
              target={url?.startsWith("data:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              onClick={handleDownload}
              aria-label={`${downloadLabel} ${fileName}`}
              style={{ pointerEvents: disabled ? "none" : undefined, opacity: disabled ? 0.6 : 1 }}
            >
              <DownloadOutlinedIcon />
              <span>{downloadLabel}</span>
            </a>
          ) : null}

          {onPreview ? (
            <button
              type="button"
              className={styles.attachmentCardActionBtnSecondary}
              onClick={handlePreview}
              aria-label={`${previewLabel} ${fileName}`}
              disabled={disabled}
            >
              <VisibilityOutlinedIcon />
              <span>{previewLabel}</span>
            </button>
          ) : null}
        </div>

        {onRemove ? (
          <button
            type="button"
            className={styles.attachmentCardActionBtnDanger}
            onClick={handleRemove}
            aria-label={`${removeLabel} ${fileName}`}
            disabled={disabled}
          >
            <DeleteOutlineOutlinedIcon />
          </button>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Standalone operational AttachmentCards collection component.
 * Renders attachments in a responsive tile grid by default, with optional list or flex layouts.
 */
export function AttachmentCards({
  attachments = [],
  variant = "card",
  layout = "grid",
  labels,
  locale = "en-US",
  emptyContent,
  onDownload,
  onPreview,
  onRemove,
  className = "",
  style,
  testId = "attachment-cards",
}: Readonly<AttachmentCardsProps>): JSX.Element {
  if (!attachments || attachments.length === 0) {
    if (emptyContent !== undefined) {
      return <>{emptyContent}</>;
    }
    return (
      <div className={styles.attachmentCardsEmpty} data-test-id={`${testId}-empty`}>
        <AttachFileOutlinedIcon sx={{ fontSize: 32, opacity: 0.5 }} />
        <span>{labels?.emptyText ?? "No attachments uploaded."}</span>
      </div>
    );
  }

  const containerLayoutClass =
    layout === "list"
      ? styles.attachmentCardsList
      : layout === "flex"
        ? styles.attachmentCardsFlex
        : styles.attachmentCardsGrid;

  return (
    <div
      className={`${styles.attachmentCardsContainer} ${containerLayoutClass} ${className}`.trim()}
      style={style}
      data-test-id={testId}
    >
      {attachments.map((attachment, index) => {
        const item = asRecord(attachment) ?? {};
        const key = String(
          item.id ??
          item.resourceId ??
          item.fileName ??
          item.name ??
          item.url ??
          `attachment-${index}`,
        );

        return (
          <AttachmentCard
            key={key}
            attachment={attachment}
            variant={variant}
            labels={labels}
            locale={locale}
            onDownload={onDownload ? (it) => onDownload(it, index) : undefined}
            onPreview={onPreview ? (it) => onPreview(it, index) : undefined}
            onRemove={onRemove ? (it) => onRemove(it, index) : undefined}
            testId={`${testId}-item-${index}`}
          />
        );
      })}
    </div>
  );
}

export default AttachmentCard;
