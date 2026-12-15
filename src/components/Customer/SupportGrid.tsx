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

export const SUPPORT_GRID_COLUMNS = {
  NUMBER: "number",
  TITLE: "title",
  STATE: "state",
  CREATED_AT: "createdAt",
  UPDATED_AT: "updatedAt",
  COMMENTS: "comments",
  ACTIONS: "actions",
} as const;

export type SupportGridColumn = typeof SUPPORT_GRID_COLUMNS[keyof typeof SUPPORT_GRID_COLUMNS];
export type SupportGridColumnsConfig = OpsGridColumnsConfig<SupportGridColumn>;
export type SupportGridServerRequest = GridServerRequestPayload;

/** Canonical customer support ticket filter fields. */
export const DEFAULT_SUPPORT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "number", headerName: "Ticket #", type: "string" },
  { field: "title", headerName: "Summary", type: "string" },
  { field: "state", headerName: "State", type: "string" },
  { field: "comments", headerName: "Comments", type: "number" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
  { field: "updatedAt", headerName: "Updated At", type: "dateTime" },
];

const supportActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

const defaultSupportColumns: GridColDef[] = [
  { field: "number", minWidth: 120 },
  { field: "title", flex: 1, minWidth: 240 },
  { field: "state", minWidth: 130 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  { field: "updatedAt", type: "dateTime", minWidth: 170 },
  { field: "comments", type: "number", minWidth: 120 },
  supportActionColumn,
];

const SupportGridBase = createEntityGrid("support", defaultSupportColumns);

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
      defaultViewsOpen = true,
      dataTestId = "opscards-support-grid",
      onAddTicket,
      addTicketLabel = "New Ticket",
      onExportTickets,
      exportTicketsLabel = "Export Tickets",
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
            .map((field) => defaultSupportColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultSupportColumns);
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
      onAdd: onAddTicket,
      addLabel: addTicketLabel,
      addTestIdSuffix: "add-ticket",
      onImport: onExportTickets,
      importLabel: exportTicketsLabel,
      importTestIdSuffix: "export-tickets",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <SupportGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          checkboxSelection={checkboxSelection}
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
    );
  },
);

SupportGrid.displayName = "SupportGrid";
