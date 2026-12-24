import { forwardRef, useCallback, useMemo, useState } from "react";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import type { OpsGridColumnsConfig } from "../../models";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import type { ThreadCraftComment, ThreadCraftSubmitPayload } from "../Chat/types";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridFilterField } from "../Tables/types";
import { ViewSupportTicketDetails, type SupportTicketDetailsData } from "./ViewSupportTicketDetails";

export const SUPPORT_GRID_COLUMNS = {
  TICKET: "ticketDetails",
  DETAILS: "details",
  CREATED_BY: "createdBy",
  NUMBER: "number",
  TITLE: "title",
  STATE: "state",
  COMMENTS: "comments",
} as const;

export type SupportGridColumn = typeof SUPPORT_GRID_COLUMNS[keyof typeof SUPPORT_GRID_COLUMNS];
export type SupportGridColumnsConfig = OpsGridColumnsConfig<SupportGridColumn>;
export type SupportGridServerRequest = GridServerRequestPayload;

/** Canonical customer support ticket filter fields matching AddEditSupportTicket. */
export const DEFAULT_SUPPORT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "number", headerName: "Ticket #", type: "string" },
  { field: "title", headerName: "Subject", type: "string" },
  { field: "description", headerName: "Description", type: "string" },
  { field: "state", headerName: "Status", type: "string" },
  { field: "priority", headerName: "Priority", type: "string" },
  { field: "category", headerName: "Category", type: "string" },
  { field: "platform", headerName: "Platform", type: "string" },
  { field: "comments", headerName: "Comments", type: "number" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

const textValue = (row: GridValidRowModel, keys: readonly string[], fallback = ""): string => {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" || typeof value === "number") {
      const text = String(value).trim();
      if (text) return text;
    }
  }
  return fallback;
};

const stripMarkup = (value: unknown): string => {
  if (typeof value !== "string") return value == null ? "" : String(value);
  return value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
};

const statusTone = (status: unknown): GridChipTone => {
  const normalized = String(status ?? "").toLowerCase();
  if (/resolved|closed|done|complete/.test(normalized)) return "green";
  if (/urgent|critical|blocked|escalat/.test(normalized)) return "rose";
  if (/progress|pending|waiting|review/.test(normalized)) return "amber";
  return "teal";
};

const priorityTone = (priority: unknown): GridChipTone => {
  const normalized = String(priority ?? "").toLowerCase();
  if (/urgent|critical|p1/.test(normalized)) return "rose";
  if (/high|p2/.test(normalized)) return "amber";
  if (/low|p4/.test(normalized)) return "slate";
  return "blue";
};

const formatSlaDue = (value: unknown, timezone?: string): string => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone || undefined,
    }).format(date);
  } catch {
    return date.toLocaleString("en-US");
  }
};

const getFallbackTicketDetails = (row: GridValidRowModel): SupportTicketDetailsData => {
  const number = textValue(row, ["number", "ticketNumber", "ticketId", "id"], "Ticket");
  const ticketNumber = number.startsWith("#") ? number : `#${number}`;
  const requester = row.requester && typeof row.requester === "object" ? (row.requester as Record<string, unknown>) : undefined;
  return {
    id: row.id as string | number | undefined,
    ticketNumber,
    title: textValue(row, ["title", "summary"], "Support request"),
    description: textValue(row, ["description", "body"]),
    status: textValue(row, ["state", "status"], "Open"),
    priority: textValue(row, ["priority"]),
    category: textValue(row, ["category"]),
    platform: textValue(row, ["platform"]),
    requester: requester
      ? {
          name: typeof requester.name === "string" ? requester.name : undefined,
          email: typeof requester.email === "string" ? requester.email : undefined,
          avatarUrl: typeof requester.avatarUrl === "string" ? requester.avatarUrl : undefined,
        }
      : undefined,
    assignee: textValue(row, ["assignee", "assignedTo"]),
    createdAt: typeof row.createdAt === "string" || row.createdAt instanceof Date ? row.createdAt : undefined,
    updatedAt: typeof row.updatedAt === "string" || row.updatedAt instanceof Date ? row.updatedAt : undefined,
    orderReference: textValue(row, ["orderReference", "orderNumber"]),
    comments: [],
    commentCount: typeof row.comments === "number" ? row.comments : undefined,
  };
};

const defaultSupportColumnDefs: GridColDef[] = [
  { field: "ticketDetails", headerName: "Ticket", flex: 1.8, minWidth: 360, sortable: false },
  { field: "details", headerName: "Details", flex: 1.15, minWidth: 250, sortable: false },
  { field: "createdBy", headerName: "Created by", flex: 1.25, minWidth: 290, sortable: false },
];

const SupportGridBase = createEntityGrid("support", defaultSupportColumnDefs);

function buildSupportColumns(openTicket: (row: GridValidRowModel) => void): GridColDef[] {
  return [
    {
      field: "ticketDetails",
      headerName: "Ticket",
      flex: 1.8,
      minWidth: 360,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const rawNum = textValue(row, ["number", "ticketNumber", "ticketId", "id"], "—");
        const ticketNumber = rawNum.startsWith("#") || rawNum === "—" ? rawNum : `#${rawNum}`;
        const title = textValue(row, ["title", "summary"], "Support request");
        const description = stripMarkup(textValue(row, ["description", "body", "internalNotes"]));
        const orderRef = textValue(row, ["orderReference", "orderNumber"]);

        return (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              openTicket(row);
            }}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "center",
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
            title="Open ticket details"
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, width: "100%", minWidth: 0 }}>
              <span
                style={{
                  flexShrink: 0,
                  padding: "2px 8px",
                  borderRadius: 6,
                  background: "#eef7f3",
                  border: "1px solid #c6e2d5",
                  color: "#087d70",
                  fontSize: 11.5,
                  fontWeight: 700,
                  lineHeight: 1.3,
                }}
              >
                {ticketNumber}
              </span>
              {orderRef && (
                <span style={{ color: "#64746d", fontSize: 11.5, fontWeight: 600 }}>
                  {orderRef}
                </span>
              )}
            </span>
            <strong
              style={{
                color: "#087d70",
                fontSize: 13.5,
                fontWeight: 700,
                lineHeight: 1.35,
                width: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </strong>
            {description && (
              <span
                style={{
                  color: "#5f746b",
                  fontSize: 12,
                  lineHeight: 1.45,
                  width: "100%",
                  overflow: "hidden",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {description}
              </span>
            )}
          </button>
        );
      },
    },
    {
      field: "details",
      headerName: "Details",
      flex: 1.15,
      minWidth: 250,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const status = textValue(row, ["state", "status"], "Open");
        const priority = textValue(row, ["priority"], "Normal");
        const category = textValue(row, ["category"]);
        const platform = textValue(row, ["platform"]);
        const timezone = textValue(row, ["timezone"]);
        const slaDueText = formatSlaDue(row.slaDueAt, timezone || undefined);
        const commentsCount = typeof row.comments === "number" ? row.comments : 0;

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 6,
              width: "100%",
              minWidth: 0,
              padding: "12px 0",
              lineHeight: 1.35,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", flexWrap: "nowrap", gap: 6, lineHeight: 1.2 }}>
              <GridChip label={status} tone={statusTone(status)} size="small" />
              <GridChip label={`Priority: ${priority}`} tone={priorityTone(priority)} size="small" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3, color: "#4f635b", fontSize: 12, lineHeight: 1.35 }}>
              {category && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
                  <CategoryOutlinedIcon sx={{ fontSize: 14, color: "#087d70", flexShrink: 0 }} />
                  <span><strong style={{ fontWeight: 600, color: "#2c463d" }}>Category:</strong> {category}</span>
                </span>
              )}
              {platform && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", color: "#5c7067", fontSize: 11.5 }}>
                  <DevicesOutlinedIcon sx={{ fontSize: 13.5, color: "#6f8279", flexShrink: 0 }} />
                  <span><strong style={{ fontWeight: 600, color: "#3d554c" }}>Platform:</strong> {platform}</span>
                </span>
              )}
              {slaDueText && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", color: "#5c7067", fontSize: 11.5 }}>
                  <ScheduleOutlinedIcon sx={{ fontSize: 13.5, color: "#6f8279", flexShrink: 0 }} />
                  <span><strong style={{ fontWeight: 600, color: "#3d554c" }}>SLA due:</strong> {slaDueText}</span>
                </span>
              )}
              {timezone && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", color: "#6f8279", fontSize: 11.5 }}>
                  <PublicOutlinedIcon sx={{ fontSize: 13.5, color: "#6f8279", flexShrink: 0 }} />
                  <span><strong style={{ fontWeight: 600, color: "#3d554c" }}>Timezone:</strong> {timezone}</span>
                </span>
              )}
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", color: "#6f8279", fontSize: 11.5 }}>
                <ForumOutlinedIcon sx={{ fontSize: 13.5, color: "#6f8279", flexShrink: 0 }} />
                <span>
                  {commentsCount} {commentsCount === 1 ? "comment" : "comments"}
                </span>
              </span>
            </div>
          </div>
        );
      },
    },
    {
      field: "createdBy",
      headerName: "Created by",
      flex: 1.25,
      minWidth: 290,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const actorSource = row.createdBy ?? row.requester;
        const actor =
          actorSource && typeof actorSource === "object"
            ? { ...(actorSource as Record<string, unknown>), createdAt: row.createdAt }
            : typeof actorSource === "string" && actorSource.trim()
              ? { name: actorSource.trim(), createdAt: row.createdAt }
              : null;

        return (
          <div style={{ display: "flex", alignItems: "center", width: "100%", minWidth: 0, padding: "10px 0", lineHeight: 1.35 }}>
            <GridAssignedCreatedByCell
              value={{ createdBy: actor }}
              showAvatar
              showEmptyFields={false}
            />
          </div>
        );
      },
    },
  ];
}

export interface SupportGridProps extends EntityGridProps {
  /** Subset or extend the canonical SupportGrid columns. */
  columnsConfig?: SupportGridColumnsConfig;
  /** Built-in header CTA for creating a support ticket. */
  onAddTicket?: () => void;
  addTicketLabel?: string;
  /** Built-in header CTA for exporting tickets. */
  onExportTickets?: () => void;
  exportTicketsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: SupportGridServerRequest) => void;
  /** Resolves richer ticket details for opening a ticket thread. */
  getTicketDetails?: (row: GridValidRowModel) => SupportTicketDetailsData | undefined;
  onViewTicket?: (row: GridValidRowModel) => void;
  onSubmitTicketComment?: (ticket: SupportTicketDetailsData, payload: ThreadCraftSubmitPayload) => Promise<ThreadCraftComment | void>;
  onReactToTicketComment?: (ticket: SupportTicketDetailsData, comment: ThreadCraftComment, emoji: string) => void;
}

/** Prop-driven customer support ticket DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const SupportGrid = forwardRef<HTMLDivElement, SupportGridProps>(
  function SupportGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      filterFields = [...DEFAULT_SUPPORT_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = false,
      showActionsColumn = false,
      dataTestId = "opscards-support-grid",
      onAddTicket,
      addTicketLabel = "New Ticket",
      onExportTickets,
      exportTicketsLabel = "Export Tickets",
      onServerRequest,
      getTicketDetails,
      onViewTicket,
      onSubmitTicketComment,
      onReactToTicketComment,
      style,
      ...props
    },
    ref,
  ) {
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

    const [selectedTicket, setSelectedTicket] = useState<SupportTicketDetailsData | null>(null);
    const openTicket = useCallback(
      (row: GridValidRowModel) => {
        setSelectedTicket(getTicketDetails?.(row) ?? getFallbackTicketDetails(row));
        onViewTicket?.(row);
      },
      [getTicketDetails, onViewTicket],
    );

    const defaultColumns = useMemo(() => buildSupportColumns(openTicket), [openTicket]);

    const resolvedColumns = useMemo(() => {
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols =
        !columns && visibleColumns?.length
          ? visibleColumns
              .map((field) => defaultColumns.find((col) => col.field === field))
              .filter((col): col is GridColDef => Boolean(col))
          : (columns ?? defaultColumns);
      return additionalColumns?.length ? [...baseCols, ...additionalColumns] : baseCols;
    }, [columns, columnsConfig, defaultColumns]);

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddTicket,
      addLabel: addTicketLabel,
      addTestIdSuffix: "add-ticket",
      onImport: onExportTickets,
      importLabel: exportTicketsLabel,
      importTestIdSuffix: "export-tickets",
    });

    return (
      <>
        <div style={{ width: "100%", minWidth: 0, ...style }}>
          <SupportGridBase
            {...props}
            ref={ref}
            rows={serverGrid.rows}
            columns={resolvedColumns}
            getRowHeight={props.getRowHeight ?? (() => "auto")}
            checkboxSelection={checkboxSelection}
            showActionsColumn={showActionsColumn}
            gridKey={gridKey ?? "opscards-tables-support"}
            minHeight={minHeight}
            height={height}
            filterFields={filterFields}
            labels={labels}
            imageGalleryLabels={imageGalleryLabels}
            defaultViewsOpen={defaultViewsOpen}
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
            cardHeaderActions={props.cardHeaderActions ?? defaultHeaderActions}
            dataTestId={dataTestId}
          />
        </div>
        {selectedTicket && (
          <ViewSupportTicketDetails
            data={selectedTicket}
            open
            onClose={() => setSelectedTicket(null)}
            onSubmitComment={onSubmitTicketComment}
            onReact={onReactToTicketComment}
            testId={`${dataTestId}-ticket-details`}
          />
        )}
      </>
    );
  },
);

SupportGrid.displayName = "SupportGrid";
