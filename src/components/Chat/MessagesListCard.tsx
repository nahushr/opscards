import { useMemo } from "react";
import type { MouseEvent } from "react";
import { OpsPressable } from "../Primitives/inputs";
import { AppAvatar, AppCircularProgress } from "../Primitives";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/chat.module.scss";

export interface MessagesListItem {
  id: string | number;
  senderName: string;
  senderAvatarUrl?: string;
  title: string;
  preview: string;
  dateLabel: string;
  unread?: boolean;
  badge?: string;
}

export interface MessagesListCardLabels {
  heading: string;
  description: string;
  unreadCountTemplate: string;
  totalCountTemplate: string;
  newMessage: string;
  deleteMessageTemplate: string;
  emptyTitle: string;
  emptyDescription: string;
  showingCountTemplate: string;
  loadMore: string;
  loadingMore: string;
  loading: string;
  loadingAriaLabel: string;
  listAriaLabel: string;
  messageAriaTemplate: string;
}

export interface MessagesListCardProps {
  messages: MessagesListItem[];
  labels: MessagesListCardLabels;
  totalCount?: number;
  loading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  onSelect?: (message: MessagesListItem) => void;
  onDelete?: (message: MessagesListItem) => void;
  onLoadMore?: () => void;
  className?: string;
}

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] ?? "").join("").toUpperCase();
}

function interpolate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce((result, [key, value]) => result.replaceAll(`{${key}}`, String(value)), template);
}

/** Prop-driven inbox list modeled on Ultimate Company's Recent messages view. */
export function MessagesListCard({ messages, labels, totalCount = messages.length, loading = false, loadingMore = false, hasMore = false, onSelect, onDelete, onLoadMore, className }: MessagesListCardProps): JSX.Element {
  const unreadCount = useMemo(() => messages.filter(message => message.unread).length, [messages]);
  const rootClassName = [styles.messagesRoot, className].filter(Boolean).join(" ");

  if (loading) {
    return <section className={rootClassName} aria-busy="true" aria-label={labels.listAriaLabel}>
      <div className={styles.loadingState} role="status" aria-live="polite">
        <AppCircularProgress size={22} aria-label={labels.loadingAriaLabel} />
        <OpsText kind="secondary">{labels.loading}</OpsText>
      </div>
    </section>;
  }

  if (messages.length === 0) {
    return <section className={rootClassName} aria-label={labels.listAriaLabel}>
      <div className={styles.emptyState}>
        <span className={styles.emptyIcon} aria-hidden="true">✉</span>
        <OpsText kind="subheader">{labels.emptyTitle}</OpsText>
        <OpsText kind="secondary">{labels.emptyDescription}</OpsText>
      </div>
    </section>;
  }

  return (
    <section className={rootClassName} aria-label={labels.listAriaLabel}>
      <div className={styles.card}>
        <header className={styles.messagesHeader}>
          <div className={styles.headingGroup}>
            <OpsText kind="subheader" className={styles.messagesHeading}>{labels.heading}</OpsText>
            <OpsText kind="secondary" className={styles.description}>{labels.description}</OpsText>
          </div>
          <div className={styles.stats}>
            <span className={`${styles.stat} ${unreadCount ? styles.unreadStat : ""}`}>{interpolate(labels.unreadCountTemplate, { count: unreadCount })}</span>
            <span className={styles.stat}>{interpolate(labels.totalCountTemplate, { count: totalCount })}</span>
          </div>
        </header>
        <div className={styles.list} role="list" aria-busy={false}>
          {messages.map((message, index) => <div className={styles.messageRow} role="listitem" key={message.id}>
            <OpsPressable
              type="button"
              className={`${styles.messageButton} ${message.unread ? styles.messageUnread : ""}`}
              aria-label={interpolate(labels.messageAriaTemplate, { sender: message.senderName, title: message.title, date: message.dateLabel })}
              onClick={() => onSelect?.(message)}
            >
              <span className={styles.avatarWrap}>
                {message.unread && <span className={styles.unreadDot} aria-hidden="true" />}
                <AppAvatar src={message.senderAvatarUrl} alt={message.senderName} className={styles.messagesAvatar}>{message.senderAvatarUrl ? null : initials(message.senderName)}</AppAvatar>
              </span>
              <span className={styles.messageContent}>
                <span className={styles.messageTopline}>
                  <span className={styles.sender}>{message.senderName}</span>
                  <span className={styles.messageMeta}>
                    {message.badge && <span className={styles.badge}>{message.badge}</span>}
                    {message.unread && <span className={styles.newBadge}>{labels.newMessage}</span>}
                    <time className={styles.date}>{message.dateLabel}</time>
                  </span>
                </span>
                <span className={styles.messageTitle}>{message.title}</span>
                <span className={styles.preview}>{message.preview}</span>
              </span>
            </OpsPressable>
            {onDelete && <OpsPressable type="button" className={styles.deleteButton} aria-label={interpolate(labels.deleteMessageTemplate, { title: message.title })} title={interpolate(labels.deleteMessageTemplate, { title: message.title })} onClick={(event: MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); onDelete(message); }}>×</OpsPressable>}
            {index < messages.length - 1 && <div className={styles.rowDivider} aria-hidden="true" />}
          </div>)}
        </div>
      </div>
      <footer className={styles.footer}>
        <OpsText kind="secondary" className={styles.counter}>{interpolate(labels.showingCountTemplate, { visible: messages.length, total: totalCount })}</OpsText>
        {hasMore && <OpsPressable type="button" className={styles.loadMore} disabled={loadingMore} onClick={onLoadMore}>{loadingMore ? labels.loadingMore : labels.loadMore}</OpsPressable>}
      </footer>
    </section>
  );
}

export default MessagesListCard;
