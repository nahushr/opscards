import { forwardRef, useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import type { OpsGridColumnsConfig } from "../../models";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridFilterField } from "../Tables/types";

export const USER_LOGS_GRID_COLUMNS = {
  LOG_ID: "logId",
  LOG_DETAILS: "logDetails",
  IP_ADDRESS: "ipAddress",
  USER_AGENT: "userAgent",
  SESSION_ID: "sessionId",
  CREATED_AT: "createdAt",
  ACTIONS: "actions",
} as const;

export type UserLogsGridColumn = typeof USER_LOGS_GRID_COLUMNS[keyof typeof USER_LOGS_GRID_COLUMNS];
export type UserLogsGridColumnsConfig = OpsGridColumnsConfig<UserLogsGridColumn>;
export type UserLogsGridServerRequest = GridServerRequestPayload;

/** Canonical User Audit Log filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_USER_LOG_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "logId", headerName: "Log ID", type: "number" },
  { field: "action", headerName: "Action", type: "string", parentField: "logDetails", nestedPath: "action" },
  { field: "description", headerName: "Description", type: "string", parentField: "logDetails", nestedPath: "description" },
  { field: "logLevel", headerName: "Log Level", type: "string", parentField: "logDetails", nestedPath: "logLevel" },
  { field: "ipAddress", headerName: "IP Address", type: "string" },
  { field: "sessionId", headerName: "Session ID", type: "string" },
  { field: "createdAt", headerName: "Timestamp", type: "dateTime" },
];

const userLogActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

const defaultUserLogColumns: GridColDef[] = [
  { field: "logId", minWidth: 90 },
  { field: "logDetails", flex: 2.2, minWidth: 340 },
  { field: "ipAddress", minWidth: 140 },
  { field: "userAgent", flex: 1.5, minWidth: 240 },
  { field: "sessionId", minWidth: 180 },
  { field: "createdAt", type: "dateTime", minWidth: 180 },
  userLogActionColumn,
];

const UserLogsGridBase = createEntityGrid(
  "user-logs",
  defaultUserLogColumns,
  {
    logDetails: "activity",
    userAgent: "longText",
    sessionId: "longText",
    createdAt: "dateTime",
    actions: "actions",
  },
  {
    logDetails: {
      activity: {
        actionField: "action",
        descriptionField: "description",
        levelField: "logLevel",
      },
    },
  },
);

export interface UserLogsGridProps extends EntityGridProps {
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

/** Prop-driven Security & User Audit Logs DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const UserLogsGrid = forwardRef<HTMLDivElement, UserLogsGridProps>(
  function UserLogsGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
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
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

UserLogsGrid.displayName = "UserLogsGrid";
