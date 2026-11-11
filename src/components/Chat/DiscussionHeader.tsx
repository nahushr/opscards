import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { JSX } from "react";
import type { ThreadCraftData, ThreadCraftVariant } from "./types";
import { formatDate } from "./utils";
import styles from "../../styles/discussions.module.scss";

interface DiscussionHeaderProps {
  data: ThreadCraftData;
  variant: ThreadCraftVariant;
}

const getEyebrow = (data: ThreadCraftData, variant: ThreadCraftVariant): string => {
  if (variant === "review") return "CUSTOMER REVIEWS";
  if (variant === "chat") return "AI CHAT";
  if (data.id == null) return "GITHUB ISSUE";
  return `GITHUB ISSUE #${data.id}`;
};

const getDefaultTitle = (variant: ThreadCraftVariant): string => {
  if (variant === "review") return "Customer reviews";
  if (variant === "chat") return "AI chat";
  return "Discussion";
};

const getAuthorLabel = (variant: ThreadCraftVariant): string => {
  if (variant === "review") return "Store";
  if (variant === "chat") return "Assistant";
  return "Opened by";
};

const getExternalLinkLabel = (variant: ThreadCraftVariant): string =>
  variant === "chat" ? "Open chat" : "View on GitHub";

const getStatusClassName = (status: string | undefined): string => {
  if (status === "open") return styles.statusOpen;
  if (status === "closed") return styles.statusClosed;
  return "";
};

export const DiscussionHeader = ({ data, variant }: DiscussionHeaderProps): JSX.Element => {
  const statusValue = data.status?.toLowerCase();
  const statusClass = getStatusClassName(statusValue);
  const authorLabel = getAuthorLabel(variant);

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <div className={styles.eyebrow}>
          {getEyebrow(data, variant)}
        </div>
        <OpsText kind="title" component="h2" className={styles.title}>
          {data.title || getDefaultTitle(variant)}
        </OpsText>
        {data.body && <OpsText kind="body" component="p" className={styles.body}>{data.body}</OpsText>}
        <div className={styles.details}>
          {data.author && (
            <OpsText kind="inherit" component="span">
              {authorLabel} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{data.author}</OpsText>
            </OpsText>
          )}
          {data.createdAt && <time>{formatDate(data.createdAt)}</time>}
          {data.status && (
            <OpsText kind="inherit" component="span" className={`${styles.status} ${statusClass}`.trim()}>{data.status}</OpsText>
          )}
        </div>
      </div>
      {data.url && (
        <AppLink className={styles.externalLink} href={data.url} target="_blank" rel="noreferrer">
          {getExternalLinkLabel(variant)} <OpsText kind="inherit" component="span" aria-hidden="true">↗</OpsText>
        </AppLink>
      )}
    </header>
  );
};

export default DiscussionHeader;
