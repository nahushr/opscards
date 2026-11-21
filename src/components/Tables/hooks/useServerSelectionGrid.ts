import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  GridColDef,
  GridPaginationModel,
  GridRowId,
  GridRowSelectionModel,
  GridSortModel,
  GridValidRowModel,
} from "@mui/x-data-grid";
import CustomNoRowsOverlay from "../components/SuperDataGridNoRowsOverlay";
import SimpleToolbar, { type SimpleToolbarProps } from "../SimpleToolbar";
import {
  GridDensity,
  LogicOperator,
  type FilterCondition,
  type FilterGroup,
} from "../StyledDataGrid";
import type {
  SuperDataGridColumnOptions,
  SuperDataGridColumnType,
  SuperDataGridRowsApi,
} from "../types";
import { fetchAllGridRows } from "./useBulkGridSelection";
import { useGridPreference } from "./useGridPreference";

export interface ServerSelectionGridRequest {
  start: number;
  end: number;
  pageSize: number;
  includeDeleted: boolean;
  logicOperator: FilterGroup["logicOperator"];
  filters: FilterCondition[];
  filterQuery?: FilterGroup["filterQuery"];
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  signal?: AbortSignal;
}

export interface ServerSelectionGridPage<Row> {
  data: Row[];
  totalDataCount: number;
}

export interface ServerSelectionGridPaginationModel {
  start: number;
  end: number;
  pageSize: number;
  includeDeleted?: boolean;
  includeExpired?: boolean;
  data?: unknown[];
  actualDataCount?: number;
  totalPaginationBlockCount?: number;
  columnName?: string;
  condition?: string;
  filterExpr?: string;
}

export interface ServerSelectionGridOptions<TRow extends GridValidRowModel, TSelection> {
  gridKey: string;
  columns: GridColDef[];
  loadPage: (request: ServerSelectionGridRequest) => Promise<ServerSelectionGridPage<TRow>>;
  getRowId: (row: TRow) => GridRowId;
  getSelectionId: (selection: TSelection) => GridRowId;
  createSelection: (row: TRow, existing?: TSelection) => TSelection;
  selectedItems: readonly TSelection[];
  onSelectionChange: (items: TSelection[]) => void;
  defaultColumnVisibilityModel?: Record<string, boolean>;
  pageSize?: number;
  selectionLabel: string;
  checkboxSelection?: boolean;
  isRowSelectable?: (row: TRow) => boolean;
  getDisplayRows?: (rows: TRow[]) => GridValidRowModel[];
  columnTypes?: Partial<Record<string, SuperDataGridColumnType>>;
  columnOptions?: Partial<Record<string, SuperDataGridColumnOptions>>;
  gridDataTestId: string;
  onRowsApiReady?: (api: SuperDataGridRowsApi<GridValidRowModel> | null) => void;
  onRowsChanged?: (rows: TRow[]) => void;
}

/** Server paging, filtering, sorting, export, and selection state for embedded data grids. */
export const useServerSelectionGrid = <TRow extends GridValidRowModel, TSelection>(
  options: ServerSelectionGridOptions<TRow, TSelection>,
) => {
  const {
    gridKey,
    columns,
    loadPage,
    getRowId,
    getSelectionId,
    createSelection,
    selectedItems,
    onSelectionChange,
    defaultColumnVisibilityModel = {},
    pageSize = 10,
    selectionLabel,
    checkboxSelection = true,
    isRowSelectable,
    getDisplayRows,
    columnTypes,
    columnOptions,
    gridDataTestId,
    onRowsApiReady: onExternalRowsApiReady,
    onRowsChanged,
  } = options;
  const [rows, setRows] = useState<TRow[]>([]);
  const rowsRef = useRef<TRow[]>([]);
  const matchingRowsRef = useRef<Map<GridRowId, TRow>>(new Map());
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const rowsApiRef = useRef<SuperDataGridRowsApi<GridValidRowModel> | null>(null);
  const selectedItemsRef = useRef<TSelection[]>([...selectedItems]);
  const onSelectionChangeRef = useRef(onSelectionChange);
  const requestSequenceRef = useRef(0);
  const mountedRef = useRef(true);
  const {
    density,
    pageSize: preferredPageSize,
    activeFilterModel: activeFilterGroup,
    sortModel,
    columnVisibilityModel,
    isHydrated,
    setDensity,
    setPageSize,
    setActiveFilterModel: setActiveFilterGroup,
    setSortModel,
    setColumnVisibilityModel,
    persist,
    reset,
  } = useGridPreference<FilterGroup>({
    gridKey,
    defaultPageSize: pageSize,
    defaultDensity: GridDensity.STANDARD,
    defaultFilterModel: { logicOperator: LogicOperator.AND, filters: [] },
    defaultColumnVisibilityModel,
    allowedPageSizes: [10, 25, 50, 100],
  });
  const [paginationModel, setPaginationModel] = useState<ServerSelectionGridPaginationModel>({
    start: 0,
    end: pageSize,
    pageSize,
    includeDeleted: false,
    actualDataCount: 0,
    totalPaginationBlockCount: 0,
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestSequenceRef.current += 1;
    };
  }, []);

  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  }, [onSelectionChange]);

  useEffect(() => {
    selectedItemsRef.current = [...selectedItems];
    const ids = new Set<GridRowId>(selectedItems.map(getSelectionId));
    rowsApiRef.current?.setRowSelectionModel({ type: "include", ids });
  }, [getSelectionId, selectedItems]);

  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  const displayRows = useMemo(
    () => getDisplayRows?.(rows) ?? (rows as GridValidRowModel[]),
    [getDisplayRows, rows],
  );
  const displayRowsRef = useRef(displayRows);
  displayRowsRef.current = displayRows;

  const getSort = useCallback(() => {
    const sort = sortModel[0];
    return {
      sortBy: sort?.field,
      sortDirection: sort ? (sort.sort === "desc" ? "desc" as const : "asc" as const) : undefined,
    };
  }, [sortModel]);

  const fetchPage = useCallback(async (
    start: number,
    end: number,
    batchSize: number,
    signal?: AbortSignal,
  ): Promise<ServerSelectionGridPage<TRow>> => {
    if (signal?.aborted) return { data: [], totalDataCount: 0 };
    return loadPage({
      start,
      end,
      pageSize: batchSize,
      includeDeleted: false,
      logicOperator: activeFilterGroup.logicOperator,
      filters: activeFilterGroup.filterQuery ? [] : activeFilterGroup.filters,
      ...(activeFilterGroup.filterQuery ? { filterQuery: activeFilterGroup.filterQuery } : {}),
      ...getSort(),
      ...(signal ? { signal } : {}),
    });
  }, [activeFilterGroup, getSort, loadPage]);

  const fetchCurrentPage = useCallback(async (): Promise<void> => {
    const requestId = ++requestSequenceRef.current;
    setLoading(true);
    try {
      const response = await fetchPage(
        paginationModel.start,
        paginationModel.end,
        paginationModel.pageSize,
      );
      if (!mountedRef.current || requestId !== requestSequenceRef.current) return;
      setRows(response.data);
      onRowsChanged?.(response.data);
      setTotalCount(response.totalDataCount);
    } catch {
      if (!mountedRef.current || requestId !== requestSequenceRef.current) return;
      setRows([]);
      onRowsChanged?.([]);
      setTotalCount(0);
    } finally {
      if (mountedRef.current && requestId === requestSequenceRef.current) setLoading(false);
    }
  }, [fetchPage, onRowsChanged, paginationModel.end, paginationModel.pageSize, paginationModel.start]);

  useEffect(() => {
    if (!isHydrated) return;
    setPaginationModel((current) => ({
      ...current,
      pageSize: preferredPageSize,
      end: preferredPageSize,
      columnName: sortModel[0]?.field,
      condition: sortModel[0] ? (sortModel[0].sort === "desc" ? "desc" : "asc") : undefined,
    }));
  }, [isHydrated, preferredPageSize, sortModel]);

  useEffect(() => {
    if (!isHydrated || paginationModel.pageSize !== preferredPageSize) return;
    void fetchCurrentPage();
    return () => {
      requestSequenceRef.current += 1;
    };
  }, [fetchCurrentPage, isHydrated, paginationModel.pageSize, preferredPageSize]);

  const fetchAll = useCallback(async (signal?: AbortSignal): Promise<TRow[]> => {
    const allRows = await fetchAllGridRows(
      async (start, end) => fetchPage(start, end, end - start, signal),
      100,
      signal,
    );
    matchingRowsRef.current = new Map(allRows.map((row) => [getRowId(row), row]));
    return allRows;
  }, [fetchPage, getRowId]);

  const handleRowsApiReady = useCallback((api: SuperDataGridRowsApi<GridValidRowModel> | null) => {
    rowsApiRef.current = api;
    onExternalRowsApiReady?.(api);
    if (!api) return;
    api.setRows(displayRowsRef.current);
    api.setRowSelectionModel({ type: "include", ids: new Set(selectedItemsRef.current.map(getSelectionId)) });
  }, [getSelectionId, onExternalRowsApiReady]);

  const handleSelectionChange = useCallback((model: GridRowSelectionModel): void => {
    if (!Array.isArray(model) && model.type === "exclude") return;
    const ids = new Set<GridRowId>(Array.isArray(model) ? model : [...model.ids]);
    const nextItems = new Map<GridRowId, TSelection>();
    selectedItemsRef.current.forEach((item) => {
      const id = getSelectionId(item);
      if (ids.has(id)) nextItems.set(id, item);
    });
    rowsRef.current.forEach((row) => {
      const id = getRowId(row);
      if (ids.has(id) && !nextItems.has(id) && (!isRowSelectable || isRowSelectable(row))) {
        nextItems.set(id, createSelection(row));
      }
    });
    ids.forEach((id) => {
      if (nextItems.has(id)) return;
      const row = matchingRowsRef.current.get(id);
      if (row && (!isRowSelectable || isRowSelectable(row))) nextItems.set(id, createSelection(row));
    });
    const nextSelection = [...nextItems.values()];
    selectedItemsRef.current = nextSelection;
    onSelectionChangeRef.current(nextSelection);
  }, [createSelection, getRowId, getSelectionId, isRowSelectable]);

  const handlePaginationChange = useCallback((model: GridPaginationModel): void => {
    setPageSize(model.pageSize);
    setPaginationModel((current) => {
      const start = model.page * model.pageSize;
      return { ...current, start, end: start + model.pageSize, pageSize: model.pageSize };
    });
  }, [setPageSize]);

  const handleFilterChange = useCallback((group: FilterGroup): void => {
    setActiveFilterGroup(group);
    persist({ activeFilterModel: group });
    setPaginationModel((current) => ({ ...current, start: 0, end: current.pageSize }));
  }, [persist, setActiveFilterGroup]);

  const handleSortChange = useCallback((model: GridSortModel): void => {
    setSortModel(model);
    const sort = model[0];
    setPaginationModel((current) => ({
      ...current,
      start: 0,
      end: current.pageSize,
      columnName: sort?.field,
      condition: sort ? (sort.sort === "desc" ? "desc" : "asc") : undefined,
    }));
  }, [setSortModel]);

  const visibleColumnFields = useMemo(() => columns
    .filter((column) => !["isDeleted", "deleted", "__check__"].includes(column.field))
    .filter((column) => columnVisibilityModel[column.field] ?? true)
    .map((column) => column.field), [columnVisibilityModel, columns]);

  const clearSelection = useCallback(() => {
    const empty: TSelection[] = [];
    selectedItemsRef.current = empty;
    rowsApiRef.current?.setRowSelectionModel({ type: "include", ids: new Set() });
    onSelectionChangeRef.current(empty);
  }, []);

  const toolbarProps = useMemo<SimpleToolbarProps>(() => ({
    density,
    onDensityChange: setDensity,
    columns,
    onFiltersChange: handleFilterChange,
    activeFilterGroup,
    rows: displayRows,
    hideIncludeDeleted: true,
    visibleColumnFields,
    columnVisibilityModel,
    onColumnVisibilityChange: setColumnVisibilityModel,
    onResetToDefault: async () => {
      await reset();
      setPaginationModel((current) => ({
        ...current,
        start: 0,
        end: pageSize,
        pageSize,
        columnName: undefined,
        condition: undefined,
      }));
    },
    onClearSelection: checkboxSelection ? clearSelection : undefined,
  }), [activeFilterGroup, checkboxSelection, clearSelection, columnVisibilityModel, columns, density, displayRows, handleFilterChange, pageSize, reset, setColumnVisibilityModel, setDensity, visibleColumnFields]);

  const buildDisplayRows = useCallback(
    (nextRows: TRow[]) => getDisplayRows?.(nextRows) ?? (nextRows as GridValidRowModel[]),
    [getDisplayRows],
  );
  const syncSelectedItems = useCallback((items: readonly TSelection[]) => {
    selectedItemsRef.current = [...items];
    rowsApiRef.current?.setRowSelectionModel({ type: "include", ids: new Set(items.map(getSelectionId)) });
  }, [getSelectionId]);

  return {
    rows: displayRows,
    loading,
    totalCount,
    paginationModel,
    setPaginationModel,
    density,
    sortModel,
    columnVisibilityModel,
    setColumnVisibilityModel,
    onSortModelChange: handleSortChange,
    onPaginationModelChange: handlePaginationChange,
    onRowsApiReady: handleRowsApiReady,
    onRowSelectionModelChange: handleSelectionChange,
    checkboxSelection,
    disableRowSelectionExcludeModel: true,
    disableRowSelectionOnClick: true,
    keepNonExistentRowsSelected: true,
    selectionLabel,
    showToolbar: true,
    embedded: true,
    embeddedFrame: false,
    workspacePadding: "none" as const,
    columnHeaderHeight: 88,
    minHeight: 480,
    showActionsColumn: false,
    pageSizeOptions: [10, 25, 50, 100],
    getAllRows: ({ signal }: { signal: AbortSignal }) => fetchAll(signal),
    getRowId: (row: GridValidRowModel) => getRowId(row as TRow),
    isRowSelectable: isRowSelectable ? ({ row }: { row: GridValidRowModel }) => isRowSelectable(row as TRow) : undefined,
    toolbarProps,
    slots: { toolbar: SimpleToolbar, noRowsOverlay: CustomNoRowsOverlay },
    columnTypes,
    columnOptions,
    gridDataTestId,
    gridKey,
    rowsRef,
    rowsApiRef,
    buildDisplayRows,
    syncSelectedItems,
  };
};
