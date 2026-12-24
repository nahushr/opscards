import type { ReactNode } from "react";
import type { GridValidRowModel } from "@mui/x-data-grid";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import type { OpsViewFieldsProps } from "../../models";
import type { OpsViewCardConfig } from "../Content/OpsViewSchemaRenderer";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { UsersGrid } from "../User/UsersGrid";
import { UserGroupGrid } from "../User/UserGroupGrid";
import type { AddEditMessageValues } from "./AddEditMessage";
import { MessageSettingsCard } from "./MessageSettingsCard";
import {
  MessageDetailCard,
  type MessagesListAttachment,
  type MessagesListPriorityConfig,
} from "./MessagesListCard";

/** Message record used by the read-only view. Its message fields mirror AddEditMessageValues. */
export interface ViewMessageData extends AddEditMessageValues {
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
  senderRole?: string;
  senderCompany?: string;
  senderAvatarUrl?: string;
  attachments?: MessagesListAttachment[];
}

export interface ViewMessageLabels {
  detailsTitle: string;
  detailsSubtitle: string;
  messageId: string;
  channel: string;
  priority: string;
  status: string;
  scheduledAt: string;
  timezone: string;
  contentTitle: string;
  contentSubtitle: string;
  subject: string;
  body: string;
  recipientsTitle: string;
  recipientsSubtitle: string;
  users: string;
  userGroups: string;
  userRecipientTemplate: string;
  userGroupRecipientTemplate: string;
  notesTitle: string;
  notesSubtitle: string;
  notes: string;
  auditTitle: string;
  auditSubtitle: string;
  emptyValue: string;
  audit: AuditTrailCardLabels;
}

export const DEFAULT_VIEW_MESSAGE_LABELS: ViewMessageLabels = {
  detailsTitle: "Message settings",
  detailsSubtitle: "Delivery channel, priority, status, and schedule.",
  messageId: "Message ID",
  channel: "Channel",
  priority: "Priority",
  status: "Status",
  scheduledAt: "Send at",
  timezone: "Timezone",
  contentTitle: "Message content",
  contentSubtitle: "Subject and message body.",
  subject: "Subject",
  body: "Message body",
  recipientsTitle: "Recipients",
  recipientsSubtitle: "Selected user groups and individual users.",
  users: "Users",
  userGroups: "User Groups",
  userRecipientTemplate: "User {id}",
  userGroupRecipientTemplate: "Group {id}",
  notesTitle: "Internal notes",
  notesSubtitle: "Private notes for the team managing this message.",
  notes: "Internal notes",
  auditTitle: "Audit trail",
  auditSubtitle: "Record creation and last modification history.",
  emptyValue: "—",
  audit: { ...DEFAULT_AUDIT_TRAIL_LABELS, title: "Audit trail" },
};

export interface ViewMessageDetailsProps extends OpsViewFieldsProps {
  data: ViewMessageData;
  labels?: Partial<Omit<ViewMessageLabels, "audit">> & { audit?: Partial<AuditTrailCardLabels> };
  icons?: Partial<Record<string, ReactNode | string>>;
  /** Optional override catalog for Users grid in Recipients. */
  userRows?: readonly GridValidRowModel[];
  /** Optional override catalog for User Groups grid in Recipients. */
  userGroupRows?: readonly GridValidRowModel[];
  /** Optional priority chip config passed through to MessageDetailCard. */
  priorityConfigs?: Record<string, MessagesListPriorityConfig>;
  /** Kept for backwards compatibility. */
  cards?: readonly OpsViewCardConfig[];
}

function getCatalogRowId(row: GridValidRowModel, preferredField: "userId" | "userGroupId"): string {
  const value = row[preferredField] ?? row.id;
  return value == null ? "" : String(value);
}

function formatDateParts(date: Date | null | undefined, timezone?: string): { dateLabel: string; timeLabel?: string } {
  if (!date || Number.isNaN(date.getTime())) {
    return { dateLabel: "" };
  }
  try {
    return {
      dateLabel: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: timezone }).format(date),
      timeLabel: new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: timezone }).format(date),
    };
  } catch {
    return { dateLabel: date.toLocaleDateString("en-US"), timeLabel: date.toLocaleTimeString("en-US") };
  }
}

function stripMarkup(value: unknown): string {
  if (typeof value !== "string") return value == null ? "" : String(value);
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/** Read-only message view stacking independent master cards with no outer wrapper card. */
export function ViewMessageDetails({
  data,
  labels: suppliedLabels,
  userRows = [],
  userGroupRows = [],
  priorityConfigs,
  className,
  style,
  testId = "view-message-details",
}: Readonly<ViewMessageDetailsProps>): JSX.Element {
  const labels: ViewMessageLabels = {
    ...DEFAULT_VIEW_MESSAGE_LABELS,
    ...suppliedLabels,
    audit: { ...DEFAULT_VIEW_MESSAGE_LABELS.audit, ...suppliedLabels?.audit },
  };

  const timezone = data.timezone || data.scheduledAt?.timezone;
  const { dateLabel, timeLabel } = formatDateParts(data.scheduledAt?.dateTime, timezone);
  const createdByObj = typeof data.createdBy === "object" && data.createdBy !== null ? data.createdBy : null;
  const senderName = createdByObj
    ? String(createdByObj.name ?? "System")
    : typeof data.createdBy === "string" && data.createdBy.trim()
      ? data.createdBy
      : "System";

  const selectedUserIdSet = new Set((data.recipientUserIds ?? []).map(String));
  const selectedGroupIdSet = new Set((data.recipientUserGroupIds ?? []).map(String));
  const matchedUsers = userRows.length > 0
    ? userRows.filter((row) => selectedUserIdSet.has(getCatalogRowId(row, "userId")))
    : [];
  const matchedGroups = userGroupRows.length > 0
    ? userGroupRows.filter((row) => selectedGroupIdSet.has(getCatalogRowId(row, "userGroupId")))
    : [];

  const usersCount = userRows.length > 0 ? matchedUsers.length : (data.recipientUserIds?.length ?? 0);
  const groupsCount = userGroupRows.length > 0 ? matchedGroups.length : (data.recipientUserGroupIds?.length ?? 0);
  const hasAudit = Boolean(data.createdBy || data.createdAt || data.modifiedBy || data.modifiedAt);
  const rawBody = typeof data.body === "string" ? data.body : "";
  const isHtml = /<[a-z][\s\S]*>/i.test(rawBody);

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        width: "100%",
        minWidth: 0,
        ...style,
      }}
      data-testid={testId}
      data-test-id={testId}
    >
      <section
        style={{
          border: "1px solid #d6e5dc",
          borderRadius: 14,
          background: "#fff",
          padding: 20,
          display: "grid",
          gap: 16,
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        <header style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #e5ece9", paddingBottom: 14 }}>
          <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "#e7f5ef", color: "#0f766e", flexShrink: 0 }}>
            <TuneOutlinedIcon />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, color: "#173e2c", fontSize: "1.05rem" }}>{labels.detailsTitle}</h3>
            <p style={{ margin: "3px 0 0", color: "#5f746b", fontSize: 13 }}>{labels.detailsSubtitle}</p>
          </div>
        </header>
        <MessageSettingsCard
          bare
          data={{
            channel: data.channel,
            priority: data.priority,
            status: data.status,
            scheduledAt: data.scheduledAt,
            timezone,
          }}
        />
      </section>

      <section
        style={{
          border: "1px solid #d6e5dc",
          borderRadius: 14,
          background: "#fff",
          padding: 20,
          display: "grid",
          gap: 16,
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        <header style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #e5ece9", paddingBottom: 14 }}>
          <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "#e7f5ef", color: "#0f766e", flexShrink: 0 }}>
            <ForumOutlinedIcon />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, color: "#173e2c", fontSize: "1.05rem" }}>{labels.contentTitle}</h3>
            <p style={{ margin: "3px 0 0", color: "#5f746b", fontSize: 13 }}>{labels.contentSubtitle}</p>
          </div>
        </header>
        <MessageDetailCard
          showHeader
          bare
          labels={{
            modalFrom: "From",
            modalMessage: labels.contentTitle,
            modalAttachments: "Attachments",
          }}
          priorityConfigs={priorityConfigs}
          message={{
            id: data.messageId,
            senderName,
            senderEmail: createdByObj?.email ? String(createdByObj.email) : undefined,
            senderRole: data.senderRole,
            senderCompany: data.senderCompany,
            senderAvatarUrl: data.senderAvatarUrl ?? (createdByObj?.avatarUrl ? String(createdByObj.avatarUrl) : undefined),
            title: data.title,
            preview: stripMarkup(rawBody),
            content: isHtml ? undefined : rawBody,
            htmlContent: isHtml ? rawBody : undefined,
            dateLabel,
            timeLabel,
            badge: Array.isArray(data.channel) ? data.channel[0] : data.channel,
            priority: data.priority,
            attachments: data.attachments,
          }}
        />
      </section>

      <section
        style={{
          border: "1px solid #d6e5dc",
          borderRadius: 14,
          background: "#fff",
          padding: 20,
          display: "grid",
          gap: 20,
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        <header style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #e5ece9", paddingBottom: 16 }}>
          <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "#e7f5ef", color: "#0f766e", flexShrink: 0 }}>
            <GroupsOutlinedIcon />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, color: "#173e2c", fontSize: "1.05rem" }}>{labels.recipientsTitle}</h3>
            <p style={{ margin: "3px 0 0", color: "#5f746b", fontSize: 13 }}>{labels.recipientsSubtitle}</p>
          </div>
          <span style={{ borderRadius: 999, padding: "5px 10px", background: "#edf7f2", color: "#14745b", fontSize: 13, fontWeight: 600 }}>
            {groupsCount} groups · {usersCount} users
          </span>
        </header>

        <section style={{ display: "grid", gap: 10, minWidth: 0 }}>
          <h4 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#173e2c", fontSize: "0.95rem" }}>
            <GroupsOutlinedIcon sx={{ fontSize: 19, color: "#0f766e" }} /> {labels.userGroups}
          </h4>
          <div style={{ width: "100%", minWidth: 0, overflowX: "auto" }}>
            <UserGroupGrid
              rows={matchedGroups}
              userCatalog={userRows}
              columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
              checkboxSelection={false}
              showActionsColumn={false}
              hideViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={64}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={720}
              height={720}
              gridKey={`${testId}-recipient-groups`}
              dataTestId={`${testId}-recipient-groups`}
            />
          </div>
        </section>

        <section style={{ display: "grid", gap: 10, minWidth: 0, borderTop: "1px solid #e5ece9", paddingTop: 18 }}>
          <h4 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#173e2c", fontSize: "0.95rem" }}>
            <PeopleAltOutlinedIcon sx={{ fontSize: 19, color: "#2563eb" }} /> {labels.users}
          </h4>
          <div style={{ width: "100%", minWidth: 0, overflowX: "auto" }}>
            <UsersGrid
              rows={matchedUsers}
              userGroupCatalog={userGroupRows}
              columnsConfig={{ visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"] }}
              checkboxSelection={false}
              showActionsColumn={false}
              hideViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={64}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={720}
              height={720}
              gridKey={`${testId}-recipient-users`}
              dataTestId={`${testId}-recipient-users`}
            />
          </div>
        </section>
      </section>

      {data.notes && (
        <section
          style={{
            border: "1px solid #d6e5dc",
            borderRadius: 14,
            background: "#fff",
            padding: 20,
            display: "grid",
            gap: 16,
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
          }}
        >
          <header style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #e5ece9", paddingBottom: 14 }}>
            <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "#e7f5ef", color: "#0f766e", flexShrink: 0 }}>
              <NotesOutlinedIcon />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ margin: 0, color: "#173e2c", fontSize: "1.05rem" }}>{labels.notesTitle}</h3>
              <p style={{ margin: "3px 0 0", color: "#5f746b", fontSize: 13 }}>{labels.notesSubtitle}</p>
            </div>
          </header>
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
            {data.notes}
          </div>
        </section>
      )}

      {hasAudit && (
        <section
          style={{
            border: "1px solid #d6e5dc",
            borderRadius: 14,
            background: "#fff",
            padding: 20,
            display: "grid",
            gap: 16,
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
          }}
        >
          <header style={{ display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #e5ece9", paddingBottom: 14 }}>
            <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 12, background: "#e7f5ef", color: "#0f766e", flexShrink: 0 }}>
              <HistoryOutlinedIcon />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ margin: 0, color: "#173e2c", fontSize: "1.05rem" }}>{labels.auditTitle}</h3>
              <p style={{ margin: "3px 0 0", color: "#5f746b", fontSize: 13 }}>{labels.auditSubtitle}</p>
            </div>
          </header>
          <AuditTrailCard
            embedded
            createdBy={data.createdBy}
            createdAt={data.createdAt}
            modifiedBy={data.modifiedBy}
            modifiedAt={data.modifiedAt}
            labels={labels.audit}
          />
        </section>
      )}
    </div>
  );
}

export default ViewMessageDetails;
