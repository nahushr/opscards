import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import type { GridPaginationModel, GridSortModel, GridValidRowModel } from "@mui/x-data-grid";
import { AppButton } from "../../Primitives";
import type { StyledDataGridProps } from "../StyledDataGrid";
import type { SuperDataGridFilterModel } from "../types";

export const GRID_ACTION_BUTTON_STYLE = {
  color: "#087d70",
  borderColor: "#087d70",
  borderRadius: 2,
  boxShadow: "none",
  textTransform: "none",
  "&:hover": { backgroundColor: "#eef8f3", borderColor: "#066a60", boxShadow: "none" },
} as const;

export const GRID_FILLED_ACTION_STYLE = {
  ...GRID_ACTION_BUTTON_STYLE,
  color: "#fff",
  backgroundColor: "#087d70",
  "&:hover": { backgroundColor: "#066a60", boxShadow: "none" },
} as const;

export interface GridServerRequestPayload {
  viewId?: string | null;
  filterModel?: SuperDataGridFilterModel | null;
  paginationModel?: GridPaginationModel | null;
  sortModel?: GridSortModel;
  includeDeleted?: boolean;
}

export interface ServerGridControllerOptions {
  rows?: readonly GridValidRowModel[];
  rowCount?: number;
  loading?: boolean;
  defaultPageSize?: number;
  paginationModel?: StyledDataGridProps["paginationModel"];
  onPaginationModelChange?: StyledDataGridProps["onPaginationModelChange"];
  filterModel?: StyledDataGridProps["filterModel"];
  onFilterModelChange?: StyledDataGridProps["onFilterModelChange"];
  sortModel?: StyledDataGridProps["sortModel"];
  onSortModelChange?: StyledDataGridProps["onSortModelChange"];
  includeDeleted?: boolean;
  onIncludeDeletedChange?: StyledDataGridProps["onIncludeDeletedChange"];
  selectedViewId?: string | null;
  onSelectedViewChange?: StyledDataGridProps["onSelectedViewChange"];
  paginationMode?: StyledDataGridProps["paginationMode"];
  filterMode?: StyledDataGridProps["filterMode"];
  sortingMode?: StyledDataGridProps["sortingMode"];
  fetchData?: StyledDataGridProps["fetchData"];
  endpoints?: StyledDataGridProps["endpoints"];
  dataSource?: StyledDataGridProps["dataSource"];
  onServerRequest?: (request: GridServerRequestPayload) => void;
  /** Triggers another fetch when a host-side service appends or updates records. */
  refreshKey?: string | number;
}

/** Shared controlled/uncontrolled server pagination, filtering, sorting, and view query controller. */
export function useServerGridController(options: ServerGridControllerOptions) {
  const [internalSelectedViewId, setInternalSelectedViewId] = useState<string | null>(null);
  const [internalPaginationModel, setInternalPaginationModel] = useState<GridPaginationModel>(() => ({
    page: 0,
    pageSize: options.defaultPageSize ?? 10,
  }));
  const [internalFilterModel, setInternalFilterModel] = useState<SuperDataGridFilterModel>({ items: [] });
  const [internalSortModel, setInternalSortModel] = useState<GridSortModel>([]);
  const [internalIncludeDeleted, setInternalIncludeDeleted] = useState<boolean>(false);
  const [serverRows, setServerRows] = useState<readonly GridValidRowModel[]>([]);
  const [serverRowCount, setServerRowCount] = useState<number>(0);
  const [serverLoading, setServerLoading] = useState<boolean>(false);

  const resolvedFetchData =
    options.fetchData ??
    options.endpoints?.fetchData ??
    options.dataSource?.fetchData ??
    options.dataSource?.endpoints?.fetchData;
  const hasFetchData = Boolean(resolvedFetchData);
  const fetchDataRef = useRef(resolvedFetchData);
  fetchDataRef.current = resolvedFetchData;

  const effectivePaginationModel = options.paginationModel ?? internalPaginationModel;
  const effectiveFilterModel = options.filterModel ?? internalFilterModel;
  const effectiveSortModel = options.sortModel ?? internalSortModel;
  const effectiveIncludeDeleted = options.includeDeleted ?? internalIncludeDeleted;
  const effectiveViewId = options.selectedViewId === undefined ? internalSelectedViewId : options.selectedViewId;

  const requestCallbackRef = useRef(options.onServerRequest);
  requestCallbackRef.current = options.onServerRequest;

  const serverRequest = useMemo<GridServerRequestPayload>(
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
    requestCallbackRef.current?.(serverRequest);
  }, [serverRequest]);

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
    options.refreshKey,
  ]);

  const resolvedEndpoints = options.endpoints
    ? { ...options.endpoints, fetchData: undefined }
    : undefined;
  const resolvedDataSource = options.dataSource
    ? {
        ...options.dataSource,
        fetchData: undefined,
        endpoints: options.dataSource.endpoints
          ? { ...options.dataSource.endpoints, fetchData: undefined }
          : undefined,
      }
    : undefined;

  return {
    rows: hasFetchData ? [...serverRows] : [...(options.rows ?? [])],
    rowCount: hasFetchData ? serverRowCount : options.rowCount,
    loading: Boolean(options.loading || (hasFetchData && serverLoading)),
    endpoints: resolvedEndpoints,
    dataSource: resolvedDataSource,
    paginationMode: (hasFetchData ? "server" : options.paginationMode ?? "client") as StyledDataGridProps["paginationMode"],
    filterMode: (hasFetchData ? "server" : options.filterMode ?? "client") as StyledDataGridProps["filterMode"],
    sortingMode: (hasFetchData ? "server" : options.sortingMode ?? "client") as StyledDataGridProps["sortingMode"],
    // Keep client grids controlled by this shared controller too, so client and
    // server grids use the same pagination, filtering, and sorting state path.
    paginationModel: effectivePaginationModel,
    filterModel: effectiveFilterModel,
    sortModel: effectiveSortModel,
    includeDeleted: effectiveIncludeDeleted,
    selectedViewId: effectiveViewId,
    onPaginationModelChange: ((model, details) => {
      if (options.paginationModel === undefined) setInternalPaginationModel(model);
      options.onPaginationModelChange?.(model, details);
    }) as StyledDataGridProps["onPaginationModelChange"],
    onFilterModelChange: ((model, details) => {
      if (options.filterModel === undefined) setInternalFilterModel(model);
      if (options.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
      options.onFilterModelChange?.(model, details);
    }) as StyledDataGridProps["onFilterModelChange"],
    onSortModelChange: ((model, details) => {
      if (options.sortModel === undefined) setInternalSortModel(model);
      options.onSortModelChange?.(model, details);
    }) as StyledDataGridProps["onSortModelChange"],
    onIncludeDeletedChange: ((checked) => {
      if (options.includeDeleted === undefined) setInternalIncludeDeleted(checked);
      if (options.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
      options.onIncludeDeletedChange?.(checked);
    }) as StyledDataGridProps["onIncludeDeletedChange"],
    onSelectedViewChange: ((id) => {
      if (options.selectedViewId === undefined) setInternalSelectedViewId(id);
      if (options.paginationModel === undefined) setInternalPaginationModel((curr) => ({ ...curr, page: 0 }));
      options.onSelectedViewChange?.(id);
    }) as StyledDataGridProps["onSelectedViewChange"],
  };
}

export interface GridHeaderActionButtonsProps {
  dataTestId: string;
  onAdd?: () => void;
  addLabel?: string;
  addTestIdSuffix?: string;
  onImport?: () => void;
  importLabel?: string;
  importTestIdSuffix?: string;
  extraActions?: ReactNode;
}

/** Shared Add / Import header action buttons rendered above entity DataGrids. */
export function buildGridHeaderActions({
  dataTestId,
  onAdd,
  addLabel = "Add",
  addTestIdSuffix = "add",
  onImport,
  importLabel = "Import",
  importTestIdSuffix = "import",
  extraActions,
}: GridHeaderActionButtonsProps): ReactNode | undefined {
  if (!onAdd && !onImport && !extraActions) return undefined;
  return (
    <div
      style={{ display: "flex", flexWrap: "wrap", gap: 8 }}
      data-testid={`${dataTestId}-header-actions`}
      data-test-id={`${dataTestId}-header-actions`}
    >
      {onAdd && (
        <AppButton
          variant="contained"
          size="small"
          sx={GRID_FILLED_ACTION_STYLE}
          startIcon={<AddIcon />}
          data-testid={`${dataTestId}-${addTestIdSuffix}`}
          data-test-id={`${dataTestId}-${addTestIdSuffix}`}
          onClick={onAdd}
        >
          {addLabel}
        </AppButton>
      )}
      {onImport && (
        <AppButton
          variant="outlined"
          size="small"
          sx={GRID_ACTION_BUTTON_STYLE}
          startIcon={<FileUploadOutlinedIcon />}
          data-testid={`${dataTestId}-${importTestIdSuffix}`}
          data-test-id={`${dataTestId}-${importTestIdSuffix}`}
          onClick={onImport}
        >
          {importLabel}
        </AppButton>
      )}
      {extraActions}
    </div>
  );
}
