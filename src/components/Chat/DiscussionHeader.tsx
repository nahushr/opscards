import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { JSX } from "react";
import type { ThreadCraftData, ThreadCraftVariant, ThreadCraftVariantLabels } from "./types";
import { formatDate } from "./utils";
import styles from "../../styles/discussions.module.scss";

interface DiscussionHeaderProps {
  data: ThreadCraftData;
  variant: ThreadCraftVariant;
  labels: ThreadCraftVariantLabels;
}

const getStatusClassName = (status: string | undefined): string => {
  if (status === "open") return styles.statusOpen;
  if (status === "closed") return styles.statusClosed;
  return "";
};

export const DiscussionHeader = ({ data, variant, labels }: DiscussionHeaderProps): JSX.Element => {
  const statusValue = data.status?.toLowerCase();
  const statusClass = getStatusClassName(statusValue);
  const eyebrow = variant === "issue" && data.id != null
    ? labels.issueHeaderEyebrowTemplate.replace("{id}", String(data.id))
    : labels.headerEyebrow;

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <div className={styles.eyebrow}>
          {eyebrow}
        </div>
        <OpsText kind="title" component="h2" className={styles.title}>
          {data.title || labels.defaultHeaderTitle}
        </OpsText>
        {data.body && <OpsText kind="body" component="p" className={styles.body}>{data.body}</OpsText>}
        <div className={styles.details}>
          {data.author && (
            <OpsText kind="inherit" component="span">
              {labels.headerAuthorLabel} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{data.author}</OpsText>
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
          {labels.externalLinkLabel} <OpsText kind="inherit" component="span" aria-hidden="true">↗</OpsText>
        </AppLink>
      )}
    </header>
  );
};

export default DiscussionHeader;
