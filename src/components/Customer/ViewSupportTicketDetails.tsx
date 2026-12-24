import type { CSSProperties, ReactNode } from "react";
import DOMPurify from "dompurify";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import { AttachmentCards, type AttachmentItem } from "../Grid/AttachmentCard";
import { AuditTrailCard } from "../Grid/AuditTrailCard";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsModal, OpsModalContent } from "../Dialog/OpsModal";
import { ThreadDiscussion } from "../Chat/ThreadDiscussion";
import type { ThreadCraftComment, ThreadCraftLabels, ThreadCraftSubmitPayload } from "../Chat/types";
import chatStyles from "../../styles/chat.module.scss";

export interface SupportTicketDetailsData {
  id?: string | number;
  ticketNumber: string;
  title: string;
  description?: string;
  status: string;
  priority?: string;
  category?: string;
  platform?: string;
  requester?: { name?: string; email?: string; avatarUrl?: string };
  assignee?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  slaDueAt?: string | Date;
  timezone?: string;
  orderReference?: string;
  internalNotes?: string;
  createdBy?: { name?: string; email?: string; avatarUrl?: string } | string | null;
  modifiedBy?: { name?: string; email?: string; avatarUrl?: string } | string | null;
  modifiedAt?: string | Date;
  tags?: readonly string[];
  attachments?: readonly AttachmentItem[];
  comments: readonly ThreadCraftComment[];
  commentCount?: number;
}

export interface ViewSupportTicketDetailsLabels {
  close: string;
  titleTemplate: string;
  subtitle: string;
  description: string;
  detailsHeading: string;
  platform: string;
  category: string;
  priority: string;
  created: string;
  updated: string;
  slaDue: string;
  orderReference: string;
  attachments: string;
  attachmentsSubtitle: string;
  noAttachments: string;
  threadTitle: string;
  threadSubtitle: string;
  threadLabels: ThreadCraftLabels;
  testId: string;
}

const threadLabels: ThreadCraftLabels = {
  variants: {
    issue: {
      sectionTitle: "Ticket conversation", sectionAriaLabel: "Support ticket conversation", commentNoun: "messages",
      emptyMessage: "No replies yet. Start the conversation below.", loadMore: "Show older replies", loadingMore: "Loading replies…",
      loadError: "Replies could not be loaded.", headerEyebrow: "Support ticket", issueHeaderEyebrowTemplate: "Ticket {id}",
      defaultHeaderTitle: "Support conversation", headerAuthorLabel: "Opened by", externalLinkLabel: "Open ticket",
    },
    review: {
      sectionTitle: "Conversation", sectionAriaLabel: "Conversation", commentNoun: "messages", emptyMessage: "No messages yet.",
      loadMore: "Show older messages", loadingMore: "Loading messages…", loadError: "Messages could not be loaded.",
      headerEyebrow: "Ticket", issueHeaderEyebrowTemplate: "Ticket {id}", defaultHeaderTitle: "Support conversation",
      headerAuthorLabel: "Opened by", externalLinkLabel: "Open ticket",
    },
    chat: {
      sectionTitle: "Conversation", sectionAriaLabel: "Conversation", commentNoun: "messages", emptyMessage: "No messages yet.",
      loadMore: "Show older messages", loadingMore: "Loading messages…", loadError: "Messages could not be loaded.",
      headerEyebrow: "Ticket", issueHeaderEyebrowTemplate: "Ticket {id}", defaultHeaderTitle: "Support conversation",
      headerAuthorLabel: "Opened by", externalLinkLabel: "Open ticket",
    },
  },
  currentUserFallback: "You",
  anonymousAuthor: "You",
  comment: {
    reactionsAriaLabel: "Reactions", reactAriaTemplate: "React with {emoji}", reactCountAriaTemplate: "React with {emoji}; {count} reactions",
    reply: "Reply", ratingAriaTemplate: "{rating} out of {maximum} stars", ratingValueTemplate: "{rating}/{maximum}", ratingMaximum: 5,
    attachmentListAriaLabel: "Attachments", attachmentNameTemplate: "Attachment {index}",
  },
  composer: {
    inputPlaceholder: "Write a message…", label: "Message", submitButton: "Send", submitting: "Sending…",
    roleOptions: { issue: ["customer", "support"], review: ["user"], chat: ["user"] },
    newCommentRole: { issue: "customer", review: "user", chat: "user" },
  },
  chatSettings: {
    closeButton: "Close", eyebrow: "Settings", title: "Chat settings", description: "Conversation settings",
    triggerLabel: "Settings", change: "Change", changeAriaTemplate: "Change {provider} {model}",
    chooseProvider: "Choose a provider", typingIndicator: "Support is typing…",
  },
};

export const DEFAULT_VIEW_SUPPORT_TICKET_DETAILS_LABELS: ViewSupportTicketDetailsLabels = {
  close: "Close ticket",
  titleTemplate: "Support ticket {ticketNumber}",
  subtitle: "Review ticket context, attachments, and conversation history.",
  description: "Description",
  detailsHeading: "Ticket details",
  platform: "Platform",
  category: "Category",
  priority: "Priority",
  created: "Created",
  updated: "Updated",
  slaDue: "SLA due",
  orderReference: "Order reference",
  attachments: "Attachments",
  attachmentsSubtitle: "Files, screenshots, and logs attached to this ticket.",
  noAttachments: "No files attached to this ticket.",
  threadTitle: "Conversation",
  threadSubtitle: "Replies and internal updates between support and requester.",
  threadLabels,
  testId: "view-support-ticket-details",
};

export interface ViewSupportTicketDetailsProps {
  data: SupportTicketDetailsData;
  /** Renders stacked master cards directly on the page instead of inside a modal. */
  inline?: boolean;
  open?: boolean;
  onClose?: () => void;
  labels?: Partial<ViewSupportTicketDetailsLabels>;
  onSubmitComment?: (ticket: SupportTicketDetailsData, payload: ThreadCraftSubmitPayload) => Promise<ThreadCraftComment | void>;
  onReact?: (ticket: SupportTicketDetailsData, comment: ThreadCraftComment, emoji: string) => void;
  onDownloadAttachment?: (attachment: AttachmentItem, index: number) => void;
  currentUser?: string;
  testId?: string;
}

const displayDate = (value?: string | Date): string | undefined => {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : undefined;
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
};

const toIsoString = (value?: string | Date): string | undefined => {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const masterCardStyle: CSSProperties = {
  width: "100%",
  minWidth: 0,
  boxSizing: "border-box",
  background: "#fff",
  border: "1px solid #d6e5dc",
  borderRadius: 14,
  padding: 20,
  display: "flex",
  flexDirection: "column",
  gap: 18,
  fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif",
};

const iconBadgeStyle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  width: 40,
  height: 40,
  borderRadius: 11,
  background: "#eef7f3",
  border: "1px solid #c6e2d5",
  color: "#087d70",
  flexShrink: 0,
};

function CardHeader({
  icon,
  title,
  subtitle,
  trailing,
}: Readonly<{
  icon: ReactNode;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
}>): JSX.Element {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        borderBottom: "1px solid #e5ece9",
        paddingBottom: 14,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
        <span style={iconBadgeStyle} aria-hidden="true">{icon}</span>
        <div style={{ minWidth: 0 }}>
          <h3 style={{ margin: 0, color: "#173e2c", fontSize: "1.02rem", fontWeight: 700, lineHeight: 1.3 }}>
            {title}
          </h3>
          {subtitle && (
            <p style={{ margin: "2px 0 0", color: "#5f746b", fontSize: 12.5, lineHeight: 1.35 }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {trailing}
    </header>
  );
}

/** Simple flat icon + label + value field matching ViewProductDetails (zero inner card boxes). */
function FlatDetailField({
  icon,
  label,
  value,
}: Readonly<{
  icon: ReactNode;
  label: string;
  value?: ReactNode;
}>): JSX.Element | null {
  if (value == null || value === "") return null;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0 }}>
      <span style={{ color: "#6c7f76", display: "inline-flex", marginTop: 2, flexShrink: 0 }}>
        {icon}
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
        <span style={{ color: "#6c7f76", fontSize: 11.5, fontWeight: 600, lineHeight: 1.25 }}>
          {label}
        </span>
        <span style={{ color: "#173e2c", fontSize: 13.5, fontWeight: 600, lineHeight: 1.35, wordBreak: "break-word" }}>
          {value}
        </span>
      </div>
    </div>
  );
}

/** Read-only ticket context with stacked flat master cards matching ViewProductDetails & ViewMessageDetails. */
export function ViewSupportTicketDetails({
  data,
  inline = false,
  open = true,
  onClose,
  labels: suppliedLabels,
  onSubmitComment,
  onReact,
  onDownloadAttachment,
  currentUser,
  testId,
}: Readonly<ViewSupportTicketDetailsProps>): JSX.Element {
  const labels = { ...DEFAULT_VIEW_SUPPORT_TICKET_DETAILS_LABELS, ...suppliedLabels };
  const selectedTestId = testId ?? labels.testId;
  const threadData = {
    id: data.id ?? data.ticketNumber,
    kind: "review" as const,
    title: data.title,
    author: data.requester?.name,
    authorAvatarUrl: data.requester?.avatarUrl,
    createdAt: toIsoString(data.createdAt),
    body: data.description,
    status: data.status,
    comments: [...data.comments],
    totalRootComments: data.commentCount ?? data.comments.length,
    authorTypeStyles: {
      support: { label: "Support", color: "#087d70", backgroundColor: "#eef7f3", borderColor: "#c6e2d5" },
      customer: { label: "Customer", color: "#1d4ed8", backgroundColor: "#eff6ff", borderColor: "#bfdbfe" },
    },
  };
  const cardsContent = (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%", minWidth: 0 }}>
      {/* Master Card 1: Ticket Details (flat icon + label + value) */}
      <section style={masterCardStyle}>
        <CardHeader
          icon={<ConfirmationNumberOutlinedIcon fontSize="small" />}
          title={data.ticketNumber}
          subtitle={labels.detailsHeading}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "18px 24px",
          }}
        >
          <FlatDetailField icon={<DevicesOutlinedIcon sx={{ fontSize: 17 }} />} label={labels.platform} value={data.platform} />
          <FlatDetailField icon={<CategoryOutlinedIcon sx={{ fontSize: 17 }} />} label={labels.category} value={data.category} />
          <FlatDetailField icon={<FlagOutlinedIcon sx={{ fontSize: 17 }} />} label={labels.priority} value={data.priority} />
          <FlatDetailField icon={<ScheduleOutlinedIcon sx={{ fontSize: 17 }} />} label={labels.slaDue} value={displayDate(data.slaDueAt)} />
          <FlatDetailField icon={<PublicOutlinedIcon sx={{ fontSize: 17 }} />} label="Timezone" value={data.timezone} />
        </div>
      </section>

      {/* Master Card 2: Subject & Description */}
      <section style={masterCardStyle}>
        <CardHeader
          icon={<DescriptionOutlinedIcon fontSize="small" />}
          title={data.title}
          subtitle={labels.description}
        />
        {data.description && (
          <div
            className={chatStyles.modalRichHtml}
            style={{ border: 0, padding: 0, background: "transparent", borderRadius: 0 }}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.description, { USE_PROFILES: { html: true } }) }}
          />
        )}
      </section>

      {/* Master Card 2: Attachments */}
      <section style={masterCardStyle}>
        <CardHeader
          icon={<AttachFileOutlinedIcon fontSize="small" />}
          title={labels.attachments}
          subtitle={labels.attachmentsSubtitle}
          trailing={
            <span
              style={{
                padding: "3px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                background: "#f2f5f3",
                border: "1px solid #dde7e1",
                color: "#4b5d56",
              }}
            >
              {data.attachments?.length ?? 0}
            </span>
          }
        />
        {data.attachments?.length ? (
          <AttachmentCards
            attachments={data.attachments}
            variant="card"
            layout="grid"
            labels={{ fallbackName: "Attachment", download: "Download", preview: "Preview" }}
            onDownload={onDownloadAttachment ?? ((item) => {
              if (item.url) {
                window.open(String(item.url), "_blank", "noopener,noreferrer");
              }
            })}
          />
        ) : (
          <span style={{ color: "#6c7f76", fontSize: 13 }}>{labels.noAttachments}</span>
        )}
      </section>

      {/* Master Card 3: Conversation */}
      <section style={{ ...masterCardStyle, gap: 0 }}>
        <CardHeader
          icon={<ForumOutlinedIcon fontSize="small" />}
          title={labels.threadTitle}
          subtitle={labels.threadSubtitle}
        />
        <div
          className={`${chatStyles.chatFullWidthWrap} ${chatStyles.supportTicketConversation}`}
        >
          <ThreadDiscussion
            data={threadData}
            labels={labels.threadLabels}
            reactionEmojis={["👍", "❤️", "👀", "🚀", "😄"]}
            variant="review"
            currentUser={currentUser ?? data.requester?.name}
            showHeader={false}
            allowReplies
            allowReplyOnAll
            allowNewComments
            allowAttachments
            allowReactions
            allowCustomReactions
            allowEmoji
            newCommentAuthorType="customer"
            replyAuthorTypes={["customer", "support"]}
            onSubmitComment={onSubmitComment ? (payload) => onSubmitComment(data, payload) : undefined}
            onReact={onReact ? (comment, emoji) => onReact(data, comment, emoji) : undefined}
          />
        </div>
      </section>

      {/* Master Card 5: Internal Notes */}
      {data.internalNotes && (
        <section style={masterCardStyle}>
          <CardHeader
            icon={<NotesOutlinedIcon fontSize="small" />}
            title="Internal notes"
            subtitle="Private context for the team managing this ticket."
          />
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 10,
              border: "1px solid #e2ebe5",
              background: "#f8fbf9",
              color: "#2b423c",
              fontSize: 13.5,
              lineHeight: 1.6,
              whiteSpace: "pre-line",
            }}
          >
            {data.internalNotes}
          </div>
        </section>
      )}

      {/* Master Card 6: Audit Trail */}
      {(data.createdBy || data.requester || data.createdAt || data.modifiedBy || data.modifiedAt || data.updatedAt) && (
        <section style={masterCardStyle}>
          <CardHeader
            icon={<HistoryOutlinedIcon fontSize="small" />}
            title="Audit trail"
            subtitle="Record creation and last modification history."
          />
          <AuditTrailCard
            embedded
            createdBy={data.createdBy ?? data.requester}
            createdAt={data.createdAt}
            modifiedBy={data.modifiedBy ?? data.assignee}
            modifiedAt={data.modifiedAt ?? data.updatedAt}
            labels={{ ...DEFAULT_AUDIT_TRAIL_LABELS, title: "Audit trail" }}
          />
        </section>
      )}
    </div>
  );

  if (inline) {
    return (
      <div data-test-id={selectedTestId} data-testid={selectedTestId} style={{ width: "100%", minWidth: 0 }}>
        {cardsContent}
      </div>
    );
  }

  return (
    <OpsModal
      open={open}
      onClose={() => onClose?.()}
      title={labels.titleTemplate.replace("{ticketNumber}", data.ticketNumber)}
      subtitle={labels.subtitle}
      maxWidth="lg"
      fullWidth
      closeButtonLabel={labels.close}
      dataTestId={selectedTestId}
    >
      <OpsModalContent>
        <div style={{ padding: "8px 0" }}>
          {cardsContent}
        </div>
      </OpsModalContent>
    </OpsModal>
  );
}

export default ViewSupportTicketDetails;
