import { forwardRef, useMemo } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import type { OpsGridColumnsConfig } from "../../models";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridActionType, SuperDataGridCellProps, SuperDataGridFilterField } from "../Tables/types";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridActivityCell } from "../Grid/GridActivityCell";
import { GridSessionTelemetryCell } from "../Grid/GridSessionTelemetryCell";
import { toast } from "../Toast";

export const USER_LOGS_GRID_COLUMNS = {
  LOG_DETAILS: "logDetails",
  SESSION_TELEMETRY: "sessionTelemetry",
  USER: "user",
  ACTIONS: "actions",
} as const;

export type UserLogsGridColumn = typeof USER_LOGS_GRID_COLUMNS[keyof typeof USER_LOGS_GRID_COLUMNS];
export type UserLogsGridColumnsConfig = OpsGridColumnsConfig<UserLogsGridColumn>;
export type UserLogsGridServerRequest = GridServerRequestPayload;

/** Canonical User Audit Log filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_USER_LOG_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "action", headerName: "Action", type: "string", parentField: "logDetails", nestedPath: "action" },
  { field: "description", headerName: "Description", type: "string", parentField: "logDetails", nestedPath: "description" },
  { field: "logLevel", headerName: "Log Level", type: "string", parentField: "logDetails", nestedPath: "logLevel" },
  { field: "ipAddress", headerName: "IP Address", type: "string" },
  { field: "sessionId", headerName: "Session ID", type: "string" },
  { field: "createdAt", headerName: "Timestamp", type: "dateTime" },
];

const userLogActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 0.75,
  minWidth: 200,
  sortable: false,
  filterable: false,
};

const defaultUserLogColumns: GridColDef[] = [
  { field: "logDetails", headerName: "Activity", flex: 1.8, minWidth: 320 },
  { field: "sessionTelemetry", headerName: "Session & Network", flex: 1.65, minWidth: 340, sortable: false },
  { field: "user", headerName: "User", flex: 1.35, minWidth: 320, sortable: false },
  userLogActionColumn,
];

const UserLogsGridBase = createEntityGrid("user-logs", defaultUserLogColumns, {});

export interface UserLogsGridActionHandlers {
  onView?: (logId: string | number, row?: GridValidRowModel) => void;
  onShare?: (logId: string | number, row?: GridValidRowModel) => void;
}

export interface UserLogsGridProps extends EntityGridProps, UserLogsGridActionHandlers {
  /** Subset or extend the canonical UserLogsGrid columns. */
  columnsConfig?: UserLogsGridColumnsConfig;
  /** Built-in header CTA for adding an audit event / annotation. */
  onAddLog?: () => void;
  addLogLabel?: string;
  /** Built-in header CTA for exporting audit logs. */
  onExportLogs?: () => void;
  exportLogsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: UserLogsGridServerRequest) => void;
}

function buildUserLogActionsCell(
  handlers: UserLogsGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function UserLogActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const logId = row.logId ?? row.id;
    const label = String(row.action ?? `#${logId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: UserLogsGridActionHandlers[keyof UserLogsGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(logId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `user-log-action-view-${logId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing log ${label}`)),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `user-log-action-share-${logId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied link for log ${label}`)),
      },
    ];
    return <GridActionsCell actions={actions} />;
  };
}

/** Prop-driven Security & User Audit Logs DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const UserLogsGrid = forwardRef<HTMLDivElement, UserLogsGridProps>(
  function UserLogsGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 720,
      height,
      filterFields = [...DEFAULT_USER_LOG_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-user-logs-grid",
      onAddLog,
      addLogLabel = "Log Event",
      onExportLogs,
      exportLogsLabel = "Export Logs",
      onView,
      onShare,
      onServerRequest,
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

    const resolvedColumns = useMemo(() => {
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols = !columns && visibleColumns?.length
        ? visibleColumns
            .map((field) => defaultUserLogColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultUserLogColumns);
      return additionalColumns?.length
        ? [
            ...baseCols.filter((c) => c.field !== "actions"),
            ...additionalColumns,
            ...baseCols.filter((c) => c.field === "actions"),
          ]
        : baseCols;
    }, [columns, columnsConfig]);

    const resolvedCellComponents = useMemo(
      () => ({
        ...props.cellComponents,
        logDetails: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridActivityCell
            action={row.action ? String(row.action) : undefined}
            description={row.description ? String(row.description) : (row.logDetails ? String(row.logDetails) : undefined)}
            level={row.logLevel ? String(row.logLevel) : undefined}
            testId={`${dataTestId}-activity-${String(row.id ?? row.logId ?? "")}`}
          />
        ),
        sessionTelemetry: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridSessionTelemetryCell
            ipAddress={row.ipAddress ? String(row.ipAddress) : undefined}
            sessionId={row.sessionId ? String(row.sessionId) : undefined}
            userAgent={row.userAgent ? String(row.userAgent) : undefined}
            testId={`${dataTestId}-telemetry-${String(row.id ?? row.logId ?? "")}`}
          />
        ),
        user: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridAssignedCreatedByCell
            value={{
              createdBy: row.user ?? row.createdByUser ?? row.createdBy ?? {
                name: "Sofia Bennett",
                email: "sofia.bennett@simplishelf.com",
                createdAt: row.createdAt,
              },
            }}
            createdTitle=""
            showAvatar
          />
        ),
        actions: buildUserLogActionsCell({ onView, onShare }, props.onAction),
      }),
      [dataTestId, onShare, onView, props.cellComponents, props.onAction],
    );

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddLog,
      addLabel: addLogLabel,
      addTestIdSuffix: "add-log",
      onImport: onExportLogs,
      importLabel: exportLogsLabel,
      importTestIdSuffix: "export-logs",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <UserLogsGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          cellComponents={resolvedCellComponents}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-user-logs"}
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
          getRowHeight={props.getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={props.getEstimatedRowHeight ?? (() => 135)}
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

UserLogsGrid.displayName = "UserLogsGrid";
