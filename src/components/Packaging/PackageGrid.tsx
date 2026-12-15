import { forwardRef } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import type { GridColDef, GridPaginationModel, GridSortModel } from "@mui/x-data-grid";
import type { OpsGridColumnsConfig } from "../../models";
import { AppButton } from "../Primitives";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import { useServerGridController } from "../Tables/grids/useServerGridController";
import {
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
  DEFAULT_SUPER_DATA_GRID_LABELS,
} from "../Tables/defaultGridLabels";
import type { SuperDataGridFilterField, SuperDataGridFilterModel } from "../Tables/types";

const PACKAGE_GRID_ACTION_BUTTON_STYLE = {
  color: "#087d70",
  borderColor: "#087d70",
  borderRadius: 2,
  boxShadow: "none",
  textTransform: "none",
  "&:hover": { backgroundColor: "#eef8f3", borderColor: "#066a60", boxShadow: "none" },
} as const;

const PACKAGE_GRID_FILLED_ACTION_STYLE = {
  ...PACKAGE_GRID_ACTION_BUTTON_STYLE,
  color: "#fff",
  backgroundColor: "#087d70",
  "&:hover": { backgroundColor: "#066a60", boxShadow: "none" },
} as const;

const commonActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 250,
  minWidth: 250,
  maxWidth: 250,
  sortable: false,
  filterable: false,
};

const defaultPackageGridMinimumWidth = 2000;

/** Minimum content width used by embedded package grids with horizontal overflow. */
export function getPackageGridMinimumWidth(columns?: readonly GridColDef[]): number {
  if (!columns?.length) return defaultPackageGridMinimumWidth;

  const configuredColumnsWidth = columns
    .filter((column) => column.field !== "actions")
    .reduce((width, column) => width + Math.max(column.width ?? 0, column.minWidth ?? 50), 0);

  return Math.max(defaultPackageGridMinimumWidth, configuredColumnsWidth);
}

const packageColumns: GridColDef[] = [
  { field: "packageDetails", flex: 1.1, minWidth: 300 },
  { field: "packageMetrics", flex: 1.45, minWidth: 460 },
  { field: "pickupLocations", flex: 1.7, minWidth: 440 },
  { field: "createdByUserInfo", type: "string", flex: 1.2, minWidth: 360 },
  commonActionColumn,
];

const PackageGridBase = createEntityGrid("packages", packageColumns, {
  packageDetails: "packageDetails",
  packageMetrics: "packageMetrics",
  pickupLocations: "packageLocations",
  createdByUserInfo: "audit",
  actions: "actions",
});

export const PACKAGE_GRID_COLUMNS = {
  PACKAGE_DETAILS: "packageDetails",
  PACKAGE_METRICS: "packageMetrics",
  PICKUP_LOCATIONS: "pickupLocations",
  CREATED_BY_USER_INFO: "createdByUserInfo",
  ACTIONS: "actions",
} as const;

export type PackageGridColumn = typeof PACKAGE_GRID_COLUMNS[keyof typeof PACKAGE_GRID_COLUMNS];

export type PackageGridColumnsConfig = OpsGridColumnsConfig<PackageGridColumn>;

export interface PackageGridServerRequest {
  viewId?: string | null;
  filterModel?: SuperDataGridFilterModel | null;
  paginationModel?: GridPaginationModel | null;
  sortModel?: GridSortModel;
  includeDeleted?: boolean;
}

/** Canonical package filter fields including nested metrics, location, and audit attributes. */
export const DEFAULT_PACKAGE_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "packageId", headerName: "Package ID", type: "number" },
  { field: "packageDetails", headerName: "Package Details", type: "string" },
  { field: "packageName", headerName: "Package Name", type: "string", parentField: "packageDetails", nestedPath: "packageName" },
  { field: "packageType", headerName: "Package Type", type: "string", parentField: "packageDetails", nestedPath: "packageType" },
  { field: "length", headerName: "Length (cm)", type: "number", parentField: "packageDetails", nestedPath: "length" },
  { field: "breadth", headerName: "Breadth (cm)", type: "number", parentField: "packageDetails", nestedPath: "breadth" },
  { field: "height", headerName: "Height (cm)", type: "number", parentField: "packageDetails", nestedPath: "height" },
  { field: "packageMetrics", headerName: "Weight, Price & Capacity", type: "string" },
  { field: "maxWeight", headerName: "Max Weight (kg)", type: "number", parentField: "packageMetrics", nestedPath: "maxWeight" },
  { field: "pricePerUnit", headerName: "Price Per Unit", type: "number", parentField: "packageMetrics", nestedPath: "pricePerUnit" },
  { field: "currency", headerName: "Currency", type: "string", parentField: "packageMetrics", nestedPath: "currency" },
  { field: "capacity", headerName: "Capacity (units)", type: "number", parentField: "packageMetrics", nestedPath: "capacity" },
  { field: "pickupLocations", headerName: "Pickup Locations", type: "string" },
  { field: "pickupLocations.name", headerName: "Pickup Location Name", type: "string", parentField: "pickupLocations", nestedPath: "name" },
  { field: "createdByUserInfo", headerName: "Created By", type: "string" },
  { field: "createdByUserInfo.firstName", headerName: "Created By · First Name", type: "string", parentField: "createdByUserInfo", nestedPath: "firstName" },
  { field: "createdByUserInfo.email", headerName: "Created By · Email", type: "string", parentField: "createdByUserInfo", nestedPath: "email" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

/** Package metric/location cells are multi-line cards, so rows need to measure their full content. */
export interface PackageGridProps extends EntityGridProps {
  /** Grouped column visibility & additional columns configuration. */
  columnsConfig?: PackageGridColumnsConfig;
  additionalColumns?: GridColDef[];
  /** Strongly-typed list of standard columns to display. */
  visibleColumns?: readonly PackageGridColumn[];
  /** Receives a serializable snapshot whenever controlled server query state changes. */
  onServerRequest?: (request: PackageGridServerRequest) => void;
  /** Optional built-in header action callbacks rendered with the standard teal styling. */
  onAddPackage?: () => void;
  onImportPackages?: () => void;
  addPackageLabel?: string;
  importPackagesLabel?: string;
}

export const PackageGrid = forwardRef<HTMLDivElement, PackageGridProps>(function PackageGrid(
  {
    getRowHeight,
    getEstimatedRowHeight,
    columnsConfig,
    additionalColumns: suppliedAdditionalColumns,
    visibleColumns: suppliedVisibleColumns,
    columns,
    columnOptions,
    labels = DEFAULT_SUPER_DATA_GRID_LABELS,
    imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
    defaultViewsOpen = true,
    filterFields = DEFAULT_PACKAGE_FILTER_FIELDS,
    dataTestId = "opscards-packages-grid",
    onServerRequest,
    onAddPackage,
    onImportPackages,
    addPackageLabel = "Add Package",
    importPackagesLabel = "Import Packages",
    style,
    ...props
  },
  ref,
) {
  const additionalColumns = columnsConfig?.additionalColumns ?? suppliedAdditionalColumns;
  const visibleColumns = columnsConfig?.visibleColumns ?? suppliedVisibleColumns;

  const serverGrid = useServerGridController({
    rows: props.rows,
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
    onServerRequest: (request) => onServerRequest?.({
      viewId: request.viewId,
      filterModel: request.filterModel,
      paginationModel: request.paginationModel,
      sortModel: request.sortModel,
      includeDeleted: request.includeDeleted,
    }),
  });

  const defaultPackageColumnOptions: PackageGridProps["columnOptions"] = {
    packageDetails: {
      packageDetails: {
        labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" },
        dimensionUnit: "cm",
      },
    },
    packageMetrics: {
      packageDetails: {
        labels: {
          maxWeight: "Max weight",
          pricePerUnit: "Price per unit",
          capacity: "Total units",
          capacityUnit: "units",
        },
      },
    },
    pickupLocations: {
      packageLocations: {
        labels: DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
        maxHeight: 176,
      },
    },
    createdByUserInfo: { audit: { showAvatar: true } },
  };

  const baseColumns = !columns && visibleColumns?.length
    ? visibleColumns
        .map((field) => packageColumns.find((col) => col.field === field))
        .filter((col): col is GridColDef => Boolean(col))
    : (columns ?? packageColumns);
  const resolvedColumns = additionalColumns?.length
    ? [
        ...baseColumns.filter((column) => column.field !== "actions"),
        ...additionalColumns,
        ...baseColumns.filter((column) => column.field === "actions"),
      ]
    : visibleColumns?.length
      ? baseColumns
      : columns;

  const defaultHeaderActions = (onAddPackage || onImportPackages) ? (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} data-testid={`${dataTestId}-header-actions`} data-test-id={`${dataTestId}-header-actions`}>
      {onAddPackage && (
        <AppButton
          variant="contained"
          size="small"
          sx={PACKAGE_GRID_FILLED_ACTION_STYLE}
          startIcon={<AddIcon />}
          data-testid={`${dataTestId}-add-package`}
          data-test-id={`${dataTestId}-add-package`}
          onClick={onAddPackage}
        >
          {addPackageLabel}
        </AppButton>
      )}
      {onImportPackages && (
        <AppButton
          variant="outlined"
          size="small"
          sx={PACKAGE_GRID_ACTION_BUTTON_STYLE}
          startIcon={<FileUploadOutlinedIcon />}
          data-testid={`${dataTestId}-import-packages`}
          data-test-id={`${dataTestId}-import-packages`}
          onClick={onImportPackages}
        >
          {importPackagesLabel}
        </AppButton>
      )}
    </div>
  ) : undefined;

  return (
    <div style={{ width: "100%", minWidth: 0, ...style }}>
      <PackageGridBase
        {...props}
        ref={ref}
        rows={serverGrid.rows}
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
        selectedViewId={serverGrid.selectedViewId}
        onSelectedViewChange={serverGrid.onSelectedViewChange}
        cardHeaderActions={props.cardHeaderActions ?? defaultHeaderActions}
        labels={labels}
        imageGalleryLabels={imageGalleryLabels}
        filterFields={filterFields}
        defaultViewsOpen={defaultViewsOpen}
        dataTestId={dataTestId}
        columnOptions={{
          ...defaultPackageColumnOptions,
          ...columnOptions,
        }}
        columns={resolvedColumns}
        autoSizeColumns={props.autoSizeColumns ?? false}
        getRowHeight={getRowHeight ?? (() => "auto")}
        getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 184)}
      />
    </div>
  );
});

PackageGrid.displayName = "PackageGrid";
