import { forwardRef, useMemo, useState, type ComponentProps } from "react";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import type { OpsGridColumnsConfig } from "../../models";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { UsersGrid } from "../User/UsersGrid";
import { UserGroupGrid } from "../User/UserGroupGrid";
import poResourceStyles from "../Tables/styles/predefined-cells.module.css";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridFilterField } from "../Tables/types";
import { ViewMessageDetails } from "./ViewMessageDetails";
import { MessageSettingsCard } from "./MessageSettingsCard";
import {
  MessageDetailModal,
  type MessagesListAttachment,
  type MessagesListItem,
  type MessagesListPriorityConfig,
} from "./MessagesListCard";
import { normalizeMessageDateTime, type MessageDateTimeInput } from "./AddEditMessage";

export const MESSAGES_GRID_COLUMNS = {
  MESSAGE_ID: "messageId",
  MESSAGE_DETAILS: "messageDetails",
  DELIVERY: "delivery",
  AUDIENCE: "audience",
  CREATED_BY: "createdBy",
  ACTIONS: "actions",
} as const;

export type MessagesGridColumn = typeof MESSAGES_GRID_COLUMNS[keyof typeof MESSAGES_GRID_COLUMNS];
export type MessagesGridColumnsConfig = OpsGridColumnsConfig<MessagesGridColumn>;
export type MessagesGridServerRequest = GridServerRequestPayload;

/** Message record fields mirror AddEditMessage, with optional grid audit metadata. */
export interface MessageGridRow extends GridValidRowModel {
  messageId: string | number;
  title: string;
  body: string;
  channel: string;
  priority: string;
  status: string;
  scheduledAt: MessageDateTimeInput;
  timezone: string;
  notes: string;
  recipientUserIds: Array<string | number>;
  recipientUserGroupIds: Array<string | number>;
  createdBy?: string | Record<string, unknown> | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: string | Record<string, unknown> | null;
  modifiedAt?: string | number | Date | null;
}

export interface MessagesGridActionHandlers {
  onView?: (messageId: string | number, row?: GridValidRowModel) => void;
  onEdit?: (messageId: string | number, row?: GridValidRowModel) => void;
  onDelete?: (messageId: string | number, row?: GridValidRowModel) => void;
  canView?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

export interface MessagesGridLabels {
  messageId: string;
  message: string;
  delivery: string;
  recipients: string;
  createdBy: string;
  users: string;
  groups: string;
  noBody: string;
  untitled: string;
  view: string;
  edit: string;
  delete: string;
  close: string;
  viewTitleTemplate: string;
}

export const DEFAULT_MESSAGES_GRID_LABELS: MessagesGridLabels = {
  messageId: "Message ID",
  message: "Message",
  delivery: "Message settings",
  recipients: "Recipients",
  createdBy: "Created by",
  users: "Users",
  groups: "Groups",
  noBody: "No message body",
  untitled: "Untitled message",
  view: "View",
  edit: "Edit",
  delete: "Delete",
  close: "Close",
  viewTitleTemplate: "Message #{messageId}",
};

export interface MessagesGridProps extends EntityGridProps, MessagesGridActionHandlers {
  /** Subset or extend the canonical MessagesGrid columns. */
  columnsConfig?: MessagesGridColumnsConfig;
  /** Header action for composing a message. */
  onAddMessage?: () => void;
  addMessageLabel?: string;
  /** Header action for importing message records. */
  onImportMessages?: () => void;
  importMessagesLabel?: string;
  messagesLabels?: Partial<MessagesGridLabels>;
  /** Emits server pagination, filter, sort, and saved-view changes. */
  onServerRequest?: (request: MessagesGridServerRequest) => void;
  viewLabels?: ComponentProps<typeof ViewMessageDetails>["labels"];
  priorityConfigs?: Record<string, MessagesListPriorityConfig>;
  /** Optional catalog of user rows displayed in the tabbed Recipients modal. */
  userRows?: readonly GridValidRowModel[];
  /** Optional catalog of user group rows displayed in the tabbed Recipients modal. */
  userGroupRows?: readonly GridValidRowModel[];
}

export const DEFAULT_MESSAGES_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "messageId", headerName: "Message ID", type: "string" },
  { field: "title", headerName: "Subject", type: "string" },
  { field: "body", headerName: "Message body", type: "string" },
  { field: "channel", headerName: "Channel", type: "string" },
  { field: "priority", headerName: "Priority", type: "string" },
  { field: "status", headerName: "Status", type: "string" },
  { field: "scheduledAt", headerName: "Send at", type: "dateTime" },
  { field: "timezone", headerName: "Timezone", type: "string" },
  { field: "notes", headerName: "Internal notes", type: "string" },
  { field: "createdAt", headerName: "Created at", type: "dateTime" },
];

const MessagesGridBase = createEntityGrid("messages", [
  { field: "messageDetails", headerName: "Message", flex: 2.0, minWidth: 420, sortable: false },
  { field: "delivery", headerName: "Message settings", flex: 1.2, minWidth: 270, sortable: false },
  { field: "audience", headerName: "Recipients", flex: 1.15, minWidth: 310, sortable: false },
  { field: "createdBy", headerName: "Created by", flex: 1.3, minWidth: 310, sortable: false },
  { field: "actions", headerName: "Actions", width: 190, minWidth: 190, sortable: false, filterable: false },
]);

function asText(value: unknown, fallback = "—"): string {
  return value == null || value === "" ? fallback : String(value);
}

function stripMarkup(value: unknown): string {
  if (typeof value !== "string") return value == null ? "" : String(value);
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function readIds(value: unknown): Array<string | number> {
  return Array.isArray(value)
    ? value.filter((item): item is string | number => typeof item === "string" || typeof item === "number")
    : [];
}

function formatScheduledAt(value: unknown, timezone?: unknown): string {
  const normalized = normalizeMessageDateTime(value as MessageDateTimeInput, typeof timezone === "string" ? timezone : undefined);
  if (!normalized.dateTime) return "";
  try {
    return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: timezone ? String(timezone) : normalized.timezone }).format(normalized.dateTime);
  } catch {
    return normalized.dateTime.toLocaleString("en-US");
  }
}

function getMessageId(row: GridValidRowModel): string | number {
  const value = row.messageId ?? row.id;
  return typeof value === "number" || typeof value === "string" ? value : "";
}

function toModalItem(row: GridValidRowModel): MessagesListItem {
  const createdByObj = typeof row.createdBy === "object" && row.createdBy !== null
    ? (row.createdBy as Record<string, unknown>)
    : null;
  const senderName = createdByObj
    ? asText(createdByObj.name ?? createdByObj.fullName, "System")
    : asText(row.createdBy, "System");
  const scheduled = formatScheduledAt(row.scheduledAt, row.timezone);
  const rawBody = typeof row.body === "string" ? row.body : "";
  const isHtml = /<[a-z][\s\S]*>/i.test(rawBody);
  const attachments = Array.isArray(row.attachments)
    ? (row.attachments as MessagesListAttachment[])
    : undefined;
  const [dateLabel = scheduled, timeLabel] = scheduled.includes(",")
    ? (() => {
        const normalized = normalizeMessageDateTime(row.scheduledAt as MessageDateTimeInput, typeof row.timezone === "string" ? row.timezone : undefined);
        if (!normalized.dateTime) return [scheduled, undefined];
        try {
          const tz = row.timezone ? String(row.timezone) : normalized.timezone;
          return [
            new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: tz }).format(normalized.dateTime),
            new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: tz }).format(normalized.dateTime),
          ];
        } catch {
          return [scheduled, undefined];
        }
      })()
    : [scheduled, undefined];

  return {
    id: getMessageId(row),
    senderName,
    senderEmail: createdByObj?.email ? String(createdByObj.email) : undefined,
    senderRole: createdByObj?.role ? String(createdByObj.role) : undefined,
    senderCompany: createdByObj?.company ? String(createdByObj.company) : undefined,
    senderAvatarUrl: createdByObj?.avatarUrl ? String(createdByObj.avatarUrl) : undefined,
    title: asText(row.title, "Untitled message"),
    preview: stripMarkup(rawBody),
    content: isHtml ? undefined : rawBody,
    htmlContent: isHtml ? rawBody : undefined,
    dateLabel: typeof row.dateLabel === "string" ? row.dateLabel : dateLabel,
    timeLabel: typeof row.timeLabel === "string" ? row.timeLabel : timeLabel,
    badge: typeof row.channel === "string" ? row.channel : undefined,
    priority: typeof row.priority === "string" ? row.priority : undefined,
    attachments,
  };
}

function getCatalogRowId(row: GridValidRowModel, preferredField: "userId" | "userGroupId"): string {
  const value = row[preferredField] ?? row.id;
  return value == null ? "" : String(value);
}

function buildMessageColumns(
  handlers: MessagesGridActionHandlers,
  openDetails: (row: GridValidRowModel) => void,
  openRecipients: (row: GridValidRowModel, tab: "users" | "groups") => void,
  userCatalog: readonly GridValidRowModel[],
  userGroupCatalog: readonly GridValidRowModel[],
  labels: MessagesGridLabels,
): GridColDef[] {
  const { onView, onEdit, onDelete, canView = true, canEdit = true, canDelete = true } = handlers;
  const userIdSet = userCatalog.length > 0 ? new Set(userCatalog.map((row) => getCatalogRowId(row, "userId"))) : null;
  const groupIdSet = userGroupCatalog.length > 0 ? new Set(userGroupCatalog.map((row) => getCatalogRowId(row, "userGroupId"))) : null;
  return [
    {
      field: "messageDetails",
      headerName: labels.message,
      flex: 2.0,
      minWidth: 420,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const title = asText(row.title, labels.untitled);
        const preview = stripMarkup(row.body);
        return (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              if (onView) {
                onView(getMessageId(row), row);
              } else {
                openDetails(row);
              }
            }}
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "flex-start",
              gap: 4,
              width: "100%",
              minWidth: 0,
              padding: "12px 0",
              margin: 0,
              background: "transparent",
              border: 0,
              cursor: "pointer",
              textAlign: "left",
              font: "inherit",
              lineHeight: 1.4,
            }}
            title={labels.view}
          >
            <strong style={{ color: "#087d70", fontSize: 13.5, fontWeight: 700, lineHeight: 1.35, width: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</strong>
            <span style={{ color: "#62756c", fontSize: 12, lineHeight: 1.45, width: "100%", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
              {preview || labels.noBody}
            </span>
          </button>
        );
      },
    },
    {
      field: "delivery",
      headerName: labels.delivery,
      flex: 1.2,
      minWidth: 270,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <MessageSettingsCard
          bare
          data={{
            channel: params.row.channel as string | string[] | null | undefined,
            priority: params.row.priority as string | null | undefined,
            status: params.row.status as string | null | undefined,
            scheduledAt: params.row.scheduledAt as MessageDateTimeInput,
            timezone: params.row.timezone as string | null | undefined,
          }}
        />
      ),
    },
    {
      field: "audience",
      headerName: labels.recipients,
      flex: 1.15,
      minWidth: 310,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const rawUserIds = readIds(params.row.recipientUserIds);
        const rawGroupIds = readIds(params.row.recipientUserGroupIds);
        const users = userIdSet
          ? rawUserIds.filter((id) => userIdSet.has(String(id))).length
          : rawUserIds.length;
        const groups = groupIdSet
          ? rawGroupIds.filter((id) => groupIdSet.has(String(id))).length
          : rawGroupIds.length;
        return (
          <div
            className={poResourceStyles.purchaseOrderResources}
            style={{ padding: "12px 0", lineHeight: 1.2, width: "100%", minWidth: 0, overflow: "hidden" }}
          >
            <div className={poResourceStyles.purchaseOrderResourceRow} style={{ flexWrap: "nowrap" }}>
              <button
                type="button"
                className={`${poResourceStyles.purchaseOrderResourcePill} ${poResourceStyles.poResourceShipments}`}
                onClick={(event) => {
                  event.stopPropagation();
                  openRecipients(params.row, "users");
                }}
              >
                <span className={poResourceStyles.purchaseOrderResourceIcon} aria-hidden="true">
                  <PersonOutlineOutlinedIcon sx={{ fontSize: 17 }} />
                </span>
                <span>{labels.users}</span>
                <span className={poResourceStyles.purchaseOrderResourceCount}>{users}</span>
              </button>
              <button
                type="button"
                className={`${poResourceStyles.purchaseOrderResourcePill} ${poResourceStyles.poResourcePayments}`}
                onClick={(event) => {
                  event.stopPropagation();
                  openRecipients(params.row, "groups");
                }}
              >
                <span className={poResourceStyles.purchaseOrderResourceIcon} aria-hidden="true">
                  <GroupsOutlinedIcon sx={{ fontSize: 17 }} />
                </span>
                <span>{labels.groups}</span>
                <span className={poResourceStyles.purchaseOrderResourceCount}>{groups}</span>
              </button>
            </div>
          </div>
        );
      },
    },
    {
      field: "createdBy",
      headerName: labels.createdBy,
      flex: 1.3,
      minWidth: 310,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div style={{ display: "flex", alignItems: "center", width: "100%", minWidth: 0, padding: "10px 0", lineHeight: 1.35 }}>
          <GridAssignedCreatedByCell
            value={{ createdBy: params.row.createdBy ? { ...(typeof params.row.createdBy === "object" ? params.row.createdBy : { name: String(params.row.createdBy) }), createdAt: params.row.createdAt } : null }}
            showAvatar
            showEmptyFields={false}
          />
        </div>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 190,
      minWidth: 190,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => {
        const messageId = getMessageId(params.row);
        const actions: GridActionDefinition[] = [];
        if (canView) {
          actions.push({
            key: "view",
            label: labels.view,
            icon: <VisibilityOutlinedIcon fontSize="small" />,
            dataTestId: `message-action-view-${messageId}`,
            onClick: () => onView ? onView(messageId, params.row) : openDetails(params.row),
          });
        }
        if (canEdit && onEdit) {
          actions.push({
            key: "edit",
            label: labels.edit,
            icon: <EditOutlinedIcon fontSize="small" />,
            dataTestId: `message-action-edit-${messageId}`,
            onClick: () => onEdit(messageId, params.row),
          });
        }
        if (canDelete && onDelete) {
          actions.push({
            key: "delete",
            label: labels.delete,
            icon: <DeleteOutlineOutlinedIcon fontSize="small" />,
            color: "error",
            dataTestId: `message-action-delete-${messageId}`,
            onClick: () => onDelete(messageId, params.row),
          });
        }
        return (
          <div style={{ display: "flex", alignItems: "center", width: "100%", padding: "10px 0", lineHeight: 1.2 }}>
            <GridActionsCell actions={actions} layout="grid" />
          </div>
        );
      },
    },
  ];
}

/** Server-capable message grid with message fields, recipient counts, and a read-only detail modal. */
export const MessagesGrid = forwardRef<HTMLDivElement, MessagesGridProps>(function MessagesGrid(
  {
    rows = [],
    columns,
    columnsConfig,
    checkboxSelection = false,
    gridKey,
    minHeight = 470,
    height,
    labels = DEFAULT_SUPER_DATA_GRID_LABELS,
    imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
    filterFields = [...DEFAULT_MESSAGES_FILTER_FIELDS],
    defaultViewsOpen = false,
    hideViews = false,
    dataTestId = "opscards-messages-grid",
    onAddMessage,
    addMessageLabel = "Add Message",
    onImportMessages,
    importMessagesLabel = "Import Messages",
    onServerRequest,
    onView,
    onEdit,
    onDelete,
    canView = true,
    canEdit = true,
    canDelete = true,
    viewLabels,
    priorityConfigs,
    userRows = [],
    userGroupRows = [],
    messagesLabels: suppliedMessagesLabels,
    style,
    ...props
  },
  ref,
) {
  const [viewTarget, setViewTarget] = useState<MessagesListItem | null>(null);
  const [recipientsTarget, setRecipientsTarget] = useState<{
    row: GridValidRowModel;
    tab: "users" | "groups";
  } | null>(null);
  const messagesLabels = { ...DEFAULT_MESSAGES_GRID_LABELS, ...suppliedMessagesLabels };
  const serverGrid = useServerGridController({
    rows,
    rowCount: props.rowCount,
    loading: props.loading,
    defaultPageSize: props.gridPreferenceDefaultPageSize ?? 10,
    paginationModel: props.paginationModel,
    onPaginationModelChange: props.onPaginationModelChange,
    filterModel: props.filterModel,
    onFilterModelChange: props.onFilterModelChange,
    sortModel: props.sortModel,
    onSortModelChange: props.onSortModelChange,
    includeDeleted: props.includeDeleted,
    onIncludeDeletedChange: props.onIncludeDeletedChange,
    selectedViewId: props.selectedViewId,
    onSelectedViewChange: props.onSelectedViewChange,
    paginationMode: props.paginationMode,
    filterMode: props.filterMode,
    sortingMode: props.sortingMode,
    fetchData: props.fetchData,
    endpoints: props.endpoints,
    dataSource: props.dataSource,
    onServerRequest,
  });

  const defaultColumns = useMemo(
    () =>
      buildMessageColumns(
        { onView, onEdit, onDelete, canView, canEdit, canDelete },
        (row) => setViewTarget(toModalItem(row)),
        (row, tab) => setRecipientsTarget({ row, tab }),
        userRows,
        userGroupRows,
        messagesLabels,
      ),
    [onView, onEdit, onDelete, canView, canEdit, canDelete, userRows, userGroupRows, messagesLabels.messageId, messagesLabels.message, messagesLabels.delivery, messagesLabels.recipients, messagesLabels.createdBy, messagesLabels.users, messagesLabels.groups, messagesLabels.noBody, messagesLabels.untitled, messagesLabels.view, messagesLabels.edit, messagesLabels.delete],
  );

  const recipientModalUsers = useMemo(() => {
    if (!recipientsTarget) return [];
    const targetIds = new Set(readIds(recipientsTarget.row.recipientUserIds).map(String));
    return userRows.filter((row) => targetIds.has(getCatalogRowId(row, "userId")));
  }, [recipientsTarget, userRows]);

  const recipientModalGroups = useMemo(() => {
    if (!recipientsTarget) return [];
    const targetIds = new Set(readIds(recipientsTarget.row.recipientUserGroupIds).map(String));
    return userGroupRows.filter((row) => targetIds.has(getCatalogRowId(row, "userGroupId")));
  }, [recipientsTarget, userGroupRows]);
  const visibleColumns = columnsConfig?.visibleColumns;
  const additionalColumns = columnsConfig?.additionalColumns;
  const baseColumns = !columns && visibleColumns?.length
    ? visibleColumns.map((field) => defaultColumns.find((column) => column.field === field)).filter((column): column is GridColDef => Boolean(column))
    : (columns ?? defaultColumns);
  const resolvedColumns = additionalColumns?.length
    ? [...baseColumns.filter((column) => column.field !== "actions"), ...additionalColumns, ...baseColumns.filter((column) => column.field === "actions")]
    : baseColumns;
  const headerActions = buildGridHeaderActions({
    dataTestId,
    onAdd: onAddMessage,
    addLabel: addMessageLabel,
    addTestIdSuffix: "add-message",
    onImport: onImportMessages,
    importLabel: importMessagesLabel,
    importTestIdSuffix: "import-messages",
  });

  return (
    <div style={{ width: "100%", minWidth: 0, ...style }}>
      <MessagesGridBase
        {...props}
        ref={ref}
        rows={serverGrid.rows}
        columns={resolvedColumns}
        columnTypes={{ ...props.columnTypes, actions: undefined }}
        checkboxSelection={checkboxSelection}
        getRowHeight={props.getRowHeight ?? (() => "auto")}
        gridKey={gridKey ?? "opscards-tables-messages"}
        minHeight={minHeight}
        height={height}
        labels={labels}
        imageGalleryLabels={imageGalleryLabels}
        filterFields={filterFields}
        defaultViewsOpen={defaultViewsOpen}
        hideViews={hideViews}
        fetchData={undefined}
        endpoints={serverGrid.endpoints}
        dataSource={serverGrid.dataSource}
        rowCount={serverGrid.rowCount}
        loading={serverGrid.loading}
        paginationMode={serverGrid.paginationMode}
        filterMode={serverGrid.filterMode}
        sortingMode={serverGrid.sortingMode}
        paginationModel={serverGrid.paginationModel}
        onPaginationModelChange={serverGrid.onPaginationModelChange}
        filterModel={serverGrid.filterModel}
        onFilterModelChange={serverGrid.onFilterModelChange}
        sortModel={serverGrid.sortModel}
        onSortModelChange={serverGrid.onSortModelChange}
        includeDeleted={serverGrid.includeDeleted}
        onIncludeDeletedChange={serverGrid.onIncludeDeletedChange}
        onSelectedViewChange={serverGrid.onSelectedViewChange}
        cardHeaderActions={props.cardHeaderActions ?? headerActions}
        dataTestId={dataTestId}
      />
      <MessageDetailModal
        message={viewTarget}
        priorityConfigs={priorityConfigs}
        labels={{ modalClose: messagesLabels.close }}
        onClose={() => setViewTarget(null)}
      />

      <OpsModalWithTabs
        open={Boolean(recipientsTarget)}
        onClose={() => setRecipientsTarget(null)}
        title={recipientsTarget ? `${messagesLabels.recipients} — ${asText(recipientsTarget.row.title, messagesLabels.untitled)}` : messagesLabels.recipients}
        subtitle={recipientsTarget ? `${recipientModalUsers.length} ${messagesLabels.users.toLowerCase()} · ${recipientModalGroups.length} ${messagesLabels.groups.toLowerCase()}` : undefined}
        maxWidth="xl"
        fullWidth
        activeTabId={recipientsTarget?.tab ?? "users"}
        onTabChange={(tabId) => {
          setRecipientsTarget((prev) =>
            prev ? { ...prev, tab: tabId === "groups" ? "groups" : "users" } : prev,
          );
        }}
        labels={{
          ...DEFAULT_IMAGE_GALLERY_LABELS,
          closeModalLabel: messagesLabels.close,
        }}
        tabs={
          recipientsTarget
            ? [
                {
                  id: "users",
                  title: `${messagesLabels.users} (${recipientModalUsers.length})`,
                  subtitle: `${recipientModalUsers.length} mapped`,
                  content: (
                    <div style={{ width: "100%", minWidth: 0, overflowX: "auto" }}>
                      <UsersGrid
                        rows={recipientModalUsers}
                        userGroupCatalog={userGroupRows}
                        columnsConfig={{ visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"] }}
                        showActionsColumn={false}
                        hideIncludeDeleted
                        embedded
                        embeddedFrame={false}
                        workspacePadding="none"
                        defaultViewsOpen={false}
                        minHeight={520}
                        height={520}
                        gridKey={`msg-recipients-users-${getMessageId(recipientsTarget.row)}`}
                      />
                    </div>
                  ),
                },
                {
                  id: "groups",
                  title: `${messagesLabels.groups} (${recipientModalGroups.length})`,
                  subtitle: `${recipientModalGroups.length} mapped`,
                  content: (
                    <div style={{ width: "100%", minWidth: 0, overflowX: "auto" }}>
                      <UserGroupGrid
                        rows={recipientModalGroups}
                        userCatalog={userRows}
                        columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
                        showActionsColumn={false}
                        hideIncludeDeleted
                        embedded
                        embeddedFrame={false}
                        workspacePadding="none"
                        defaultViewsOpen={false}
                        minHeight={520}
                        height={520}
                        gridKey={`msg-recipients-groups-${getMessageId(recipientsTarget.row)}`}
                      />
                    </div>
                  ),
                },
              ]
            : []
        }
      />
    </div>
  );
});

MessagesGrid.displayName = "MessagesGrid";

export default MessagesGrid;
