import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import type { GridColDef, GridPaginationModel, GridSortModel, GridValidRowModel } from "@mui/x-data-grid";
import type { OpsGridColumnsConfig } from "../../models";
import { AppButton } from "../Primitives";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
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
  flex: 1.3,
  minWidth: 410,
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

  const [internalSelectedViewId, setInternalSelectedViewId] = useState<string | null>(null);
  const [internalPaginationModel, setInternalPaginationModel] = useState<GridPaginationModel>(() => ({
    page: 0,
    pageSize: props.gridPreferenceDefaultPageSize ?? 10,
  }));
  const [internalFilterModel, setInternalFilterModel] = useState<SuperDataGridFilterModel>({ items: [] });
  const [internalSortModel, setInternalSortModel] = useState<GridSortModel>([]);
  const [internalIncludeDeleted, setInternalIncludeDeleted] = useState<boolean>(false);
  const [serverRows, setServerRows] = useState<readonly GridValidRowModel[]>([]);
  const [serverRowCount, setServerRowCount] = useState<number>(0);
  const [serverLoading, setServerLoading] = useState<boolean>(false);

  const resolvedFetchData =
    props.fetchData ??
    props.endpoints?.fetchData ??
    props.dataSource?.fetchData ??
    props.dataSource?.endpoints?.fetchData;
  const hasFetchData = Boolean(resolvedFetchData);
  const fetchDataRef = useRef(resolvedFetchData);
  fetchDataRef.current = resolvedFetchData;

  const effectivePaginationModel = props.paginationModel ?? internalPaginationModel;
  const effectiveFilterModel = props.filterModel ?? internalFilterModel;
  const effectiveSortModel = props.sortModel ?? internalSortModel;
  const effectiveIncludeDeleted = props.includeDeleted ?? internalIncludeDeleted;
  const effectiveViewId = props.selectedViewId === undefined ? internalSelectedViewId : props.selectedViewId;

  const requestCallback = useRef(onServerRequest);
  requestCallback.current = onServerRequest;
  const request = useMemo<PackageGridServerRequest>(
    () => ({
      viewId: effectiveViewId,
      filterModel: effectiveViewId ? null : effectiveFilterModel ?? null,
      paginationModel: effectivePaginationModel ?? null,
      sortModel: effectiveSortModel ?? [],
      includeDeleted: effectiveIncludeDeleted,
    }),
    [effectiveViewId, effectiveFilterModel, effectivePaginationModel, effectiveSortModel, effectiveIncludeDeleted],
  );
  useEffect(() => {
    requestCallback.current?.(request);
  }, [request]);

  useEffect(() => {
    const fn = fetchDataRef.current;
    if (!hasFetchData || !fn) return undefined;
    let active = true;
    setServerLoading(true);
    void fn({
      page: effectivePaginationModel.page,
      pageSize: effectivePaginationModel.pageSize,
      filterModel: effectiveViewId ? null : effectiveFilterModel,
      sortModel: effectiveSortModel,
      viewId: effectiveViewId,
      includeDeleted: effectiveIncludeDeleted,
    })
      .then((result) => {
        if (!active) return;
        setServerRows([...result.rows]);
        setServerRowCount(result.rowCount);
        setServerLoading(false);
      })
      .catch(() => {
        if (active) setServerLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    hasFetchData,
    effectivePaginationModel,
    effectiveFilterModel,
    effectiveSortModel,
    effectiveViewId,
    effectiveIncludeDeleted,
  ]);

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
        chipColor: "#7c3aed",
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

  const resolvedEndpoints = props.endpoints
    ? { ...props.endpoints, fetchData: undefined }
    : undefined;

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
        rows={resolvedFetchData ? [...serverRows] : (props.rows ?? [])}
        fetchData={undefined}
        endpoints={resolvedEndpoints}
        rowCount={resolvedFetchData ? serverRowCount : props.rowCount}
        loading={Boolean(props.loading || (resolvedFetchData && serverLoading))}
        paginationMode={resolvedFetchData ? "server" : props.paginationMode}
        filterMode={resolvedFetchData ? "server" : props.filterMode}
        sortingMode={resolvedFetchData ? "server" : props.sortingMode}
        paginationModel={resolvedFetchData ? effectivePaginationModel : props.paginationModel}
        onPaginationModelChange={(model, details) => {
          if (props.paginationModel === undefined) setInternalPaginationModel(model);
          props.onPaginationModelChange?.(model, details);
        }}
        filterModel={resolvedFetchData ? effectiveFilterModel : props.filterModel}
        onFilterModelChange={(model, details) => {
          if (props.filterModel === undefined) setInternalFilterModel(model);
          if (props.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
          props.onFilterModelChange?.(model, details);
        }}
        sortModel={resolvedFetchData ? effectiveSortModel : props.sortModel}
        onSortModelChange={(model, details) => {
          if (props.sortModel === undefined) setInternalSortModel(model);
          props.onSortModelChange?.(model, details);
        }}
        includeDeleted={effectiveIncludeDeleted}
        onIncludeDeletedChange={(checked) => {
          if (props.includeDeleted === undefined) setInternalIncludeDeleted(checked);
          if (props.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
          props.onIncludeDeletedChange?.(checked);
        }}
        onSelectedViewChange={(id) => {
          if (props.selectedViewId === undefined) setInternalSelectedViewId(id);
          if (props.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
          props.onSelectedViewChange?.(id);
        }}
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
