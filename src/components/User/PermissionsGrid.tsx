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

export const PERMISSIONS_GRID_COLUMNS = {
  PERMISSION_ID: "permissionId",
  PERMISSION_NAME: "permissionName",
  PERMISSION_CODE: "permissionCode",
  CATEGORY: "category",
  DESCRIPTION: "description",
  ACTIONS: "actions",
} as const;

export type PermissionsGridColumn = typeof PERMISSIONS_GRID_COLUMNS[keyof typeof PERMISSIONS_GRID_COLUMNS];
export type PermissionsGridColumnsConfig = OpsGridColumnsConfig<PermissionsGridColumn>;
export type PermissionsGridServerRequest = GridServerRequestPayload;

/** Canonical Permission catalog filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PERMISSION_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "permissionId", headerName: "Permission ID", type: "number" },
  { field: "permissionName", headerName: "Permission Name", type: "string" },
  { field: "permissionCode", headerName: "Permission Code", type: "string" },
  { field: "category", headerName: "Category", type: "string" },
  { field: "description", headerName: "Description", type: "string" },
];

const permissionActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

const defaultPermissionColumns: GridColDef[] = [
  { field: "permissionId", minWidth: 80 },
  { field: "permissionName", flex: 1.2, minWidth: 200 },
  { field: "permissionCode", flex: 1.1, minWidth: 180 },
  { field: "category", minWidth: 170 },
  { field: "description", flex: 1.6, minWidth: 280 },
  permissionActionColumn,
];

const PermissionsGridBase = createEntityGrid("permissions", defaultPermissionColumns, {
  category: "badge",
  description: "longText",
  actions: "actions",
});

export interface PermissionsGridProps extends EntityGridProps {
  /** Subset or extend the canonical PermissionsGrid columns. */
  columnsConfig?: PermissionsGridColumnsConfig;
  /** Built-in header CTA for adding a permission policy. */
  onAddPermission?: () => void;
  addPermissionLabel?: string;
  /** Built-in header CTA for importing permissions. */
  onImportPermissions?: () => void;
  importPermissionsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: PermissionsGridServerRequest) => void;
}

/** Prop-driven Enterprise Permissions DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const PermissionsGrid = forwardRef<HTMLDivElement, PermissionsGridProps>(
  function PermissionsGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      filterFields = [...DEFAULT_PERMISSION_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-permissions-grid",
      onAddPermission,
      addPermissionLabel = "Add Permission",
      onImportPermissions,
      importPermissionsLabel = "Import Permissions",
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
            .map((field) => defaultPermissionColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultPermissionColumns);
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
      onAdd: onAddPermission,
      addLabel: addPermissionLabel,
      addTestIdSuffix: "add-permission",
      onImport: onImportPermissions,
      importLabel: importPermissionsLabel,
      importTestIdSuffix: "import-permissions",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <PermissionsGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-permissions"}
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

PermissionsGrid.displayName = "PermissionsGrid";
