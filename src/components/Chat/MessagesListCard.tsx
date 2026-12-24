import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import { OpsModal } from "../Dialog/OpsModal";
import { AttachmentCards } from "../Grid/AttachmentCard";
import { AppAvatar, AppCircularProgress } from "../Primitives";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/chat.module.scss";

export interface MessagesListAttachment {
  id?: string | number;
  name: string;
  sizeLabel?: string;
  type?: string;
  url?: string;
}

export interface MessagesListPriorityConfig {
  label?: string;
  color?: string;
  backgroundColor?: string;
  borderColor?: string;
}

export interface MessagesListItem {
  id: string | number;
  senderName: string;
  senderAvatarUrl?: string;
  senderEmail?: string;
  senderRole?: string;
  senderCompany?: string;
  title: string;
  preview: string;
  content?: string;
  htmlContent?: string;
  dateLabel: string;
  timeLabel?: string;
  unread?: boolean;
  badge?: string;
  priority?: string;
  priorityLabel?: string;
  priorityColor?: string;
  priorityBackgroundColor?: string;
  priorityBorderColor?: string;
  attachments?: MessagesListAttachment[];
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
  modalClose?: string;
  modalFrom?: string;
  modalMessage?: string;
  modalAttachments?: string;
  modalNoAttachments?: string;
  modalDelete?: string;
  modalDownload?: string;
}

export interface MessagesListCardProps {
  messages: MessagesListItem[];
  labels: MessagesListCardLabels;
  totalCount?: number;
  loading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  disableDetailModal?: boolean;
  priorityConfigs?: Record<string, MessagesListPriorityConfig>;
  onSelect?: (message: MessagesListItem) => void;
  onDelete?: (message: MessagesListItem) => void;
  onLoadMore?: () => void;
  className?: string;
}

const DEFAULT_PRIORITY_CONFIGS: Record<string, Required<MessagesListPriorityConfig>> = {
  low: {
    label: "Low",
    color: "#475467",
    backgroundColor: "#f2f4f7",
    borderColor: "#d0d5dd",
  },
  normal: {
    label: "Normal",
    color: "#087d70",
    backgroundColor: "#eef7f3",
    borderColor: "#c6e2d5",
  },
  high: {
    label: "High",
    color: "#b54708",
    backgroundColor: "#fffaeb",
    borderColor: "#fedf89",
  },
  urgent: {
    label: "Urgent",
    color: "#b42318",
    backgroundColor: "#fef3f2",
    borderColor: "#fecdca",
  },
};

function resolvePriorityStyle(
  message: MessagesListItem,
  priorityConfigs?: Record<string, MessagesListPriorityConfig>,
): { label: string; color: string; backgroundColor: string; borderColor: string } | null {
  if (!message.priority && !message.priorityLabel) {
    return null;
  }
  const key = (message.priority ?? "").trim().toLowerCase();
  const customConfig =
    priorityConfigs?.[message.priority ?? ""] ??
    priorityConfigs?.[key];
  const fallback = DEFAULT_PRIORITY_CONFIGS[key] ?? DEFAULT_PRIORITY_CONFIGS.normal;

  return {
    label: message.priorityLabel ?? customConfig?.label ?? message.priority ?? fallback.label,
    color: message.priorityColor ?? customConfig?.color ?? fallback.color,
    backgroundColor: message.priorityBackgroundColor ?? customConfig?.backgroundColor ?? fallback.backgroundColor,
    borderColor: message.priorityBorderColor ?? customConfig?.borderColor ?? fallback.borderColor,
  };
}

const AVATAR_TONES = [
  styles.avatarToneEmerald,
  styles.avatarToneTeal,
  styles.avatarToneSlate,
  styles.avatarToneIndigo,
  styles.avatarToneAmber,
];

function avatarToneClass(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

function renderFallbackAvatarIcon(name: string, badge?: string): JSX.Element {
  const lower = `${name} ${badge ?? ""}`.toLowerCase();
  if (lower.includes("system") || lower.includes("bot") || lower.includes("alert")) {
    return <SmartToyOutlinedIcon sx={{ fontSize: 20 }} />;
  }
  if (
    lower.includes("retail") ||
    lower.includes("logistics") ||
    lower.includes("supply") ||
    lower.includes("partners") ||
    lower.includes("co.") ||
    lower.includes("inc")
  ) {
    return <BusinessOutlinedIcon sx={{ fontSize: 20 }} />;
  }
  return <PersonOutlineOutlinedIcon sx={{ fontSize: 20 }} />;
}

function sanitizeMessageHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

function interpolate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce((result, [key, value]) => result.replaceAll(`{${key}}`, String(value)), template);
}

export interface MessageDetailCardProps {
  message: MessagesListItem;
  labels?: Partial<MessagesListCardLabels>;
  priorityConfigs?: Record<string, MessagesListPriorityConfig>;
  /** Shows the title and date/time header when rendered standalone outside a modal. */
  showHeader?: boolean;
  /** Removes outer card border/background when embedded inside MessageDetailModal or ViewMessageDetails. */
  bare?: boolean;
  /** Enables max-height scrolling (used inside MessageDetailModal). */
  scrollable?: boolean;
  className?: string;
}

/** Standalone prop-driven message detail view reused inside MessageDetailModal and ViewMessageDetails. */
export function MessageDetailCard({
  message,
  labels,
  priorityConfigs,
  showHeader = true,
  bare = false,
  scrollable = false,
  className,
}: MessageDetailCardProps): JSX.Element {
  const modalPriority = resolvePriorityStyle(message, priorityConfigs);
  const subtitle = [message.dateLabel, message.timeLabel].filter(Boolean).join(" · ");

  const body = (
    <div className={scrollable ? styles.modalBody : bare ? styles.detailCardBareBody : styles.detailCardBody}>
      {showHeader && (
        <header className={styles.detailCardHeader}>
          <strong className={styles.detailCardTitle}>{message.title}</strong>
          {subtitle && <span className={styles.detailCardSubtitle}>{subtitle}</span>}
        </header>
      )}

      <section className={styles.modalSection}>
        <div className={styles.modalSectionLabel}>{labels?.modalFrom ?? "From"}</div>
        <div className={styles.modalSenderCard}>
          <AppAvatar
            src={message.senderAvatarUrl}
            alt={message.senderName}
            className={[
              styles.messagesAvatar,
              message.senderAvatarUrl ? "" : avatarToneClass(message.senderName),
            ].filter(Boolean).join(" ")}
          >
            {message.senderAvatarUrl ? null : renderFallbackAvatarIcon(message.senderName, message.badge)}
          </AppAvatar>
          <div className={styles.modalSenderInfo}>
            <div className={styles.modalSenderTop}>
              <span className={styles.modalSenderName}>{message.senderName}</span>
              {message.badge && <span className={styles.badge}>{message.badge}</span>}
              {modalPriority && (
                <span
                  className={styles.priorityBadge}
                  style={{
                    color: modalPriority.color,
                    backgroundColor: modalPriority.backgroundColor,
                    borderColor: modalPriority.borderColor,
                  }}
                >
                  {modalPriority.label}
                </span>
              )}
            </div>
            {(message.senderRole || message.senderCompany) && (
              <div className={styles.modalSenderMeta}>
                {[message.senderRole, message.senderCompany].filter(Boolean).join(" · ")}
              </div>
            )}
            {message.senderEmail && (
              <div className={styles.modalSenderEmail}>{message.senderEmail}</div>
            )}
          </div>
        </div>
      </section>

      <section className={styles.modalSection}>
        <div className={styles.modalSectionLabel}>{labels?.modalMessage ?? "Message"}</div>
        {message.htmlContent ? (
          <div
            className={styles.modalRichHtml}
            dangerouslySetInnerHTML={{ __html: sanitizeMessageHtml(message.htmlContent) }}
          />
        ) : (
          <div className={styles.modalMessageContent}>
            {message.content ?? message.preview}
          </div>
        )}
      </section>

      <section className={styles.modalSection}>
        <div className={styles.modalSectionHeader}>
          <span className={styles.modalSectionLabel}>{labels?.modalAttachments ?? "Attachments"}</span>
          <span className={styles.stat}>{message.attachments?.length ?? 0}</span>
        </div>
        <AttachmentCards
          attachments={message.attachments?.map((attachment) => ({
            id: attachment.id,
            name: attachment.name,
            fileName: attachment.name,
            fileSize: attachment.sizeLabel,
            mimeType: attachment.type,
            url: attachment.url,
          }))}
          layout="grid"
          variant="card"
          labels={{
            fallbackName: "Message attachment",
            download: labels?.modalDownload ?? "Download",
            emptyText: labels?.modalNoAttachments ?? "No attachments on this message.",
          }}
        />
      </section>
    </div>
  );

  if (bare) {
    return body;
  }

  return (
    <section className={[styles.detailCardSurface, className].filter(Boolean).join(" ")}>
      {body}
    </section>
  );
}

export interface MessageDetailModalProps {
  message: MessagesListItem | null;
  labels?: Partial<MessagesListCardLabels>;
  priorityConfigs?: Record<string, MessagesListPriorityConfig>;
  onClose: () => void;
}

/** Shared rich-HTML message detail modal reused by MessagesListCard and MessagesGrid. */
export function MessageDetailModal({
  message,
  labels,
  priorityConfigs,
  onClose,
}: MessageDetailModalProps): JSX.Element {
  return (
    <OpsModal
      open={Boolean(message)}
      onClose={onClose}
      closeButtonLabel={labels?.modalClose ?? "Close"}
      maxWidth="md"
      fullWidth
      surfaceClassName={styles.messageModalSurface}
      headerClassName={styles.messageModalHeader}
      title={message?.title}
      subtitle={
        message
          ? [message.dateLabel, message.timeLabel].filter(Boolean).join(" · ")
          : undefined
      }
    >
      {message && (
        <MessageDetailCard
          message={message}
          labels={labels}
          priorityConfigs={priorityConfigs}
          showHeader={false}
          bare
          scrollable
        />
      )}
    </OpsModal>
  );
}

/** Prop-driven inbox list matching the OpsCards emerald theme. */
export function MessagesListCard({
  messages,
  labels,
  totalCount = messages.length,
  loading = false,
  loadingMore = false,
  hasMore = false,
  disableDetailModal = false,
  priorityConfigs,
  onSelect,
  onDelete,
  onLoadMore,
  className,
}: MessagesListCardProps): JSX.Element {
  const [selectedMessageId, setSelectedMessageId] = useState<string | number | null>(null);
  const unreadCount = useMemo(() => messages.filter(message => message.unread).length, [messages]);
  const rootClassName = [styles.messagesRoot, className].filter(Boolean).join(" ");
  const activeMessage = useMemo(
    () => (selectedMessageId === null ? null : messages.find(message => message.id === selectedMessageId) ?? null),
    [messages, selectedMessageId],
  );

  const handleSelectMessage = (message: MessagesListItem) => {
    onSelect?.(message);
    if (!disableDetailModal) {
      setSelectedMessageId(message.id);
    }
  };

  const handleCloseModal = () => {
    setSelectedMessageId(null);
  };

  if (loading) {
    return (
      <section className={rootClassName} aria-busy="true" aria-label={labels.listAriaLabel}>
        <div className={styles.card}>
          <div className={styles.loadingState} role="status" aria-live="polite">
            <AppCircularProgress size={22} aria-label={labels.loadingAriaLabel} />
            <OpsText kind="secondary">{labels.loading}</OpsText>
          </div>
        </div>
      </section>
    );
  }

  if (messages.length === 0) {
    return (
      <section className={rootClassName} aria-label={labels.listAriaLabel}>
        <div className={styles.card}>
          <header className={styles.messagesHeader}>
            <div className={styles.headerLead}>
              <span className={styles.headerIcon} aria-hidden="true">
                <MailOutlineOutlinedIcon fontSize="small" />
              </span>
              <div className={styles.headingGroup}>
                <OpsText kind="subheader" className={styles.messagesHeading}>{labels.heading}</OpsText>
                <OpsText kind="secondary" className={styles.description}>{labels.description}</OpsText>
              </div>
            </div>
            <div className={styles.stats}>
              <span className={styles.stat}>{interpolate(labels.totalCountTemplate, { count: totalCount })}</span>
            </div>
          </header>
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <InboxOutlinedIcon fontSize="small" />
            </span>
            <OpsText kind="subheader" className={styles.emptyTitle}>{labels.emptyTitle}</OpsText>
            <OpsText kind="secondary" className={styles.emptyDescription}>{labels.emptyDescription}</OpsText>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={rootClassName} aria-label={labels.listAriaLabel}>
      <div className={styles.card}>
        <header className={styles.messagesHeader}>
          <div className={styles.headerLead}>
            <span className={styles.headerIcon} aria-hidden="true">
              <MailOutlineOutlinedIcon fontSize="small" />
            </span>
            <div className={styles.headingGroup}>
              <OpsText kind="subheader" className={styles.messagesHeading}>{labels.heading}</OpsText>
              <OpsText kind="secondary" className={styles.description}>{labels.description}</OpsText>
            </div>
          </div>
          <div className={styles.stats}>
            {unreadCount > 0 && (
              <span className={`${styles.stat} ${styles.unreadStat}`}>
                <span className={styles.statDot} aria-hidden="true" />
                {interpolate(labels.unreadCountTemplate, { count: unreadCount })}
              </span>
            )}
            <span className={styles.stat}>{interpolate(labels.totalCountTemplate, { count: totalCount })}</span>
          </div>
        </header>

        <div className={styles.list} role="list" aria-busy={false}>
          {messages.map((message) => {
            const rowClassName = [
              styles.messageRow,
              message.unread ? styles.messageRowUnread : "",
            ].filter(Boolean).join(" ");
            const avatarClassName = [
              styles.messagesAvatar,
              message.senderAvatarUrl ? "" : avatarToneClass(message.senderName),
            ].filter(Boolean).join(" ");

            const priorityChip = resolvePriorityStyle(message, priorityConfigs);

            return (
              <div className={rowClassName} role="listitem" key={message.id}>
                <button
                  type="button"
                  className={`${styles.messageButton} ${message.unread ? styles.messageUnread : ""}`}
                  aria-label={interpolate(labels.messageAriaTemplate, { sender: message.senderName, title: message.title, date: message.dateLabel })}
                  onClick={() => handleSelectMessage(message)}
                >
                  <span className={styles.avatarWrap}>
                    <AppAvatar src={message.senderAvatarUrl} alt={message.senderName} className={avatarClassName}>
                      {message.senderAvatarUrl ? null : renderFallbackAvatarIcon(message.senderName, message.badge)}
                    </AppAvatar>
                    {message.unread && <span className={styles.unreadDot} aria-hidden="true" />}
                  </span>

                  <span className={styles.messageContent}>
                    <span className={styles.messageTopline}>
                      <span className={styles.senderRow}>
                        <span className={styles.sender}>{message.senderName}</span>
                        {message.badge && <span className={styles.badge}>{message.badge}</span>}
                        {message.unread && <span className={styles.newBadge}>{labels.newMessage}</span>}
                        {Boolean(message.attachments?.length) && (
                          <span className={styles.attachmentCountPill}>
                            <AttachFileOutlinedIcon sx={{ fontSize: 13 }} />
                            {message.attachments!.length}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className={styles.messageTitle}>{message.title}</span>
                    <span className={styles.preview}>{message.preview}</span>
                  </span>
                </button>

                <div className={styles.rowAside}>
                  <div className={styles.rowMetaTop}>
                    {priorityChip && (
                      <span
                        className={styles.priorityBadge}
                        style={{
                          color: priorityChip.color,
                          backgroundColor: priorityChip.backgroundColor,
                          borderColor: priorityChip.borderColor,
                        }}
                      >
                        {priorityChip.label}
                      </span>
                    )}
                    <div className={styles.timestampGroup}>
                      <time className={styles.date}>{message.dateLabel}</time>
                      {message.timeLabel && <span className={styles.time}>{message.timeLabel}</span>}
                    </div>
                  </div>
                  {onDelete && (
                    <button
                      type="button"
                      className={styles.deleteButton}
                      aria-label={interpolate(labels.deleteMessageTemplate, { title: message.title })}
                      title={interpolate(labels.deleteMessageTemplate, { title: message.title })}
                      onClick={(event: MouseEvent<HTMLButtonElement>) => {
                        event.stopPropagation();
                        onDelete(message);
                      }}
                    >
                      <DeleteOutlineOutlinedIcon sx={{ fontSize: 18 }} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <footer className={styles.footer}>
          <OpsText kind="secondary" className={styles.counter}>
            {interpolate(labels.showingCountTemplate, { visible: messages.length, total: totalCount })}
          </OpsText>
          {hasMore && (
            <button type="button" className={styles.loadMore} disabled={loadingMore} onClick={onLoadMore}>
              {loadingMore ? labels.loadingMore : labels.loadMore}
            </button>
          )}
        </footer>
      </div>

      {!disableDetailModal && (
        <MessageDetailModal
          message={activeMessage}
          labels={labels}
          priorityConfigs={priorityConfigs}
          onClose={handleCloseModal}
        />
      )}
    </section>
  );
}

export default MessagesListCard;
