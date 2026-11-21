import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GridRowId, GridRowSelectionModel } from "@mui/x-data-grid";

export interface BulkSelectableRow {
  isDeleted?: boolean | null;
  deleted?: boolean | null;
}

export interface BulkGridSelectionOptions<T extends BulkSelectableRow> {
  rows: T[];
  includeDeleted: boolean;
  getRowId: (row: T) => GridRowId;
  getIsDeleted?: (row: T) => boolean;
  onSelectionRejected?: (reason: "mixed-deletion-status") => void;
}

export interface BulkGridSelectionState<T extends BulkSelectableRow> {
  rowSelectionModel: GridRowSelectionModel;
  selectedIds: GridRowId[];
  selectedRows: T[];
  selectedCount: number;
  selectedStatus: boolean | null;
  handleRowSelectionChange: (model: GridRowSelectionModel) => void;
  rememberRows: (rows: T[]) => void;
  clearSelection: () => void;
  isRowSelectable: (params: { row: T }) => boolean;
}

const selectionIds = (model: GridRowSelectionModel): GridRowId[] =>
  Array.isArray(model) ? model : Array.from(model.ids);

const selectionModel = (ids: Iterable<GridRowId>): GridRowSelectionModel => ({
  type: "include",
  ids: new Set(ids),
});

/** Keeps row selection and selected records stable across server-paginated pages. */
export const useBulkGridSelection = <T extends BulkSelectableRow>({
  rows,
  includeDeleted,
  getRowId,
  getIsDeleted = (row) => Boolean(row.isDeleted ?? row.deleted),
  onSelectionRejected,
}: BulkGridSelectionOptions<T>): BulkGridSelectionState<T> => {
  const [selectedIds, setSelectedIds] = useState<GridRowId[]>([]);
  const [selectedRowsMap, setSelectedRowsMap] = useState<Map<GridRowId, T>>(
    () => new Map(),
  );
  const [selectedStatus, setSelectedStatus] = useState<boolean | null>(null);
  const selectedIdsRef = useRef(selectedIds);
  const selectedRowsMapRef = useRef(selectedRowsMap);
  selectedIdsRef.current = selectedIds;
  selectedRowsMapRef.current = selectedRowsMap;

  useEffect(() => {
    if (!includeDeleted && selectedStatus === true) {
      selectedIdsRef.current = [];
      selectedRowsMapRef.current = new Map();
      setSelectedIds([]);
      setSelectedStatus(null);
      setSelectedRowsMap(new Map());
    }
  }, [includeDeleted, selectedStatus]);

  const rowMap = useMemo(
    () => new Map<GridRowId, T>(rows.map((row) => [getRowId(row), row])),
    [getRowId, rows],
  );

  const getStatusForId = useCallback(
    (id: GridRowId): boolean | null => {
      const row = rowMap.get(id) ?? selectedRowsMapRef.current.get(id);
      return row == null ? null : getIsDeleted(row);
    },
    [getIsDeleted, rowMap],
  );

  const setSelection = useCallback(
    (ids: GridRowId[], records: T[] = []): void => {
      const nextIds = Array.from(new Set(ids));
      const firstKnownStatus =
        nextIds
          .map(getStatusForId)
          .find((status): status is boolean => status !== null) ?? null;
      const nextStatus = selectedStatus ?? firstKnownStatus;
      const hasMixedStatus = nextIds.some((id) => {
        const status = getStatusForId(id);
        return status !== null && nextStatus !== null && status !== nextStatus;
      });

      if (hasMixedStatus) {
        onSelectionRejected?.("mixed-deletion-status");
        return;
      }

      const nextMap = new Map(selectedRowsMapRef.current);
      nextMap.forEach((_row, id) => {
        if (!nextIds.includes(id)) nextMap.delete(id);
      });
      records.forEach((row) => {
        const id = getRowId(row);
        if (nextIds.includes(id)) nextMap.set(id, row);
      });
      rows.forEach((row) => {
        const id = getRowId(row);
        if (nextIds.includes(id)) nextMap.set(id, row);
      });

      selectedIdsRef.current = nextIds;
      selectedRowsMapRef.current = nextMap;
      setSelectedIds(nextIds);
      setSelectedStatus(nextIds.length === 0 ? null : nextStatus);
      setSelectedRowsMap(nextMap);
    },
    [getRowId, getStatusForId, onSelectionRejected, rows, selectedStatus],
  );

  const handleRowSelectionChange = useCallback(
    (newModel: GridRowSelectionModel): void => {
      const selectedOnPage = new Set(selectionIds(newModel));
      if (selectedOnPage.size === 0) {
        setSelection([]);
        return;
      }
      const currentPageIds = new Set(rows.map(getRowId));
      const nextIds = new Set(selectedIdsRef.current);
      selectedOnPage.forEach((id) => nextIds.add(id));
      currentPageIds.forEach((id) => {
        if (!selectedOnPage.has(id)) nextIds.delete(id);
      });
      setSelection(Array.from(nextIds));
    },
    [getRowId, rows, setSelection],
  );

  const rememberRows = useCallback(
    (records: T[]): void => {
      const nextMap = new Map(selectedRowsMapRef.current);
      records.forEach((row) => nextMap.set(getRowId(row), row));
      selectedRowsMapRef.current = nextMap;
      setSelectedRowsMap(nextMap);
    },
    [getRowId],
  );

  const clearSelection = useCallback((): void => {
    selectedIdsRef.current = [];
    selectedRowsMapRef.current = new Map();
    setSelectedIds([]);
    setSelectedStatus(null);
    setSelectedRowsMap(new Map());
  }, []);

  const selectedRows = selectedIds
    .map((id) => selectedRowsMap.get(id))
    .filter((row): row is T => row != null);

  return {
    rowSelectionModel: selectionModel(selectedIds),
    selectedIds,
    selectedRows,
    selectedCount: selectedIds.length,
    selectedStatus,
    handleRowSelectionChange,
    rememberRows,
    clearSelection,
    isRowSelectable: ({ row }) =>
      (includeDeleted || !getIsDeleted(row)) &&
      (selectedStatus === null || getIsDeleted(row) === selectedStatus),
  };
};

export interface GridPageResponse<T> {
  data: T[];
  totalDataCount: number;
}

/** Fetches all rows matching a server-side grid query in sequential pages. */
export const fetchAllGridRows = async <T>(
  fetchPage: (start: number, end: number) => Promise<GridPageResponse<T>>,
  batchSize = 100,
  signal?: AbortSignal,
): Promise<T[]> => {
  const records: T[] = [];
  let start = 0;
  let totalDataCount = 0;
  do {
    if (signal?.aborted) return [];
    const response = await fetchPage(start, start + batchSize);
    if (signal?.aborted) return [];
    const page = response.data ?? [];
    records.push(...page);
    totalDataCount = response.totalDataCount;
    if (page.length === 0) break;
    start += page.length;
  } while (start < totalDataCount);
  return records;
};
