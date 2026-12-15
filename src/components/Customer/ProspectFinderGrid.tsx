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

export const PROSPECT_FINDER_GRID_COLUMNS = {
  TITLE: "title",
  ADDRESS: "address",
  CONTACTED: "contacted",
  SOCIAL_PROFILES: "socialProfiles",
  CREATED_AT: "createdAt",
  ACTIONS: "actions",
} as const;

export type ProspectFinderGridColumn = typeof PROSPECT_FINDER_GRID_COLUMNS[keyof typeof PROSPECT_FINDER_GRID_COLUMNS];
export type ProspectFinderGridColumnsConfig = OpsGridColumnsConfig<ProspectFinderGridColumn>;
export type ProspectFinderGridServerRequest = GridServerRequestPayload;

/** Canonical B2B prospect filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PROSPECT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "title", headerName: "Company / Name", type: "string" },
  { field: "industry", headerName: "Industry", type: "string" },
  { field: "city", headerName: "City", type: "string", parentField: "address", nestedPath: "city" },
  { field: "totalScore", headerName: "Fit Rating", type: "number" },
  { field: "contacted", headerName: "Contacted", type: "string" },
  { field: "status", headerName: "Status", type: "string" },
  { field: "createdAt", headerName: "Discovered At", type: "dateTime" },
];

const prospectActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

const defaultProspectColumns: GridColDef[] = [
  { field: "title", flex: 1.2, minWidth: 240 },
  { field: "address", flex: 1.2, minWidth: 250 },
  { field: "contacted", minWidth: 130 },
  { field: "socialProfiles", minWidth: 200 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  prospectActionColumn,
];

const ProspectFinderGridBase = createEntityGrid("prospect-finder", defaultProspectColumns, {
  title: "titleDescription",
  address: "address",
  contacted: "badge",
  createdAt: "dateTime",
  actions: "actions",
});

export interface ProspectFinderGridProps extends EntityGridProps {
  /** Subset or extend the canonical ProspectFinderGrid columns. */
  columnsConfig?: ProspectFinderGridColumnsConfig;
  /** Built-in header CTA for adding a prospect. */
  onAddProspect?: () => void;
  addProspectLabel?: string;
  /** Built-in header CTA for importing prospects. */
  onImportProspects?: () => void;
  importProspectsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: ProspectFinderGridServerRequest) => void;
}

/** Prop-driven prospect discovery DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const ProspectFinderGrid = forwardRef<HTMLDivElement, ProspectFinderGridProps>(
  function ProspectFinderGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      filterFields = [...DEFAULT_PROSPECT_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-prospect-finder-grid",
      onAddProspect,
      addProspectLabel = "Add Prospect",
      onImportProspects,
      importProspectsLabel = "Import Prospects",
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
            .map((field) => defaultProspectColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultProspectColumns);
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
      onAdd: onAddProspect,
      addLabel: addProspectLabel,
      addTestIdSuffix: "add-prospect",
      onImport: onImportProspects,
      importLabel: importProspectsLabel,
      importTestIdSuffix: "import-prospects",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <ProspectFinderGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-prospect-finder"}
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

ProspectFinderGrid.displayName = "ProspectFinderGrid";
