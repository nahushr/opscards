import type React from "react";
import type {
  GridFilterModel,
  GridPaginationModel,
  GridSortModel,
} from "@mui/x-data-grid";

import type { FilterCondition, FilterGroup, PaginatedGridInterface } from "../StyledDataGrid";
import type {
  SuperDataGridFilterGroup,
  SuperDataGridRowClassNameParams,
} from "../SuperDataGrid";

export interface GridRequestGuard {
  begin: () => number;
  isLatest: (id: number) => boolean;
}

type GridFetchRequest = {
  start: number;
  end: number;
  pageSize: number;
  includeDeleted: boolean;
  logicOperator: FilterGroup["logicOperator"];
  filters: FilterCondition[];
  filterQuery?: SuperDataGridFilterGroup;
  [key: string]: unknown;
};

const fetchVersions = new WeakMap<object, number>();

export const handlePaginationModelChange = (
  model: GridPaginationModel,
  setPaginationModel: React.Dispatch<React.SetStateAction<PaginatedGridInterface>>,
): void => {
  const start = model.page * model.pageSize;
  setPaginationModel((current) => ({
    ...current,
    start,
    end: start + model.pageSize,
    pageSize: model.pageSize,
  }));
};

export const handleFilterModelChange = (
  model: GridFilterModel,
  _paginationModel: PaginatedGridInterface,
  setPaginationModel: React.Dispatch<React.SetStateAction<PaginatedGridInterface>>,
): void => {
  const filter = model.items[0];
  setPaginationModel((current) => ({
    ...current,
    start: 0,
    end: current.pageSize,
    columnName: filter?.value ? filter.field : undefined,
    condition: filter?.value ? filter.operator : undefined,
    filterExpr: filter?.value == null ? undefined : String(filter.value),
  }));
};

export const handleSortModelChange = (
  model: GridSortModel,
  setPaginationModel: React.Dispatch<React.SetStateAction<PaginatedGridInterface>>,
): void => {
  const sort = model[0];
  setPaginationModel((current) => ({
    ...current,
    columnName: sort?.field,
    condition: sort ? (sort.sort === "desc" ? "desc" : "asc") : undefined,
  }));
};

export const handleIncludeDeletedChange = (
  checked: boolean,
  setIncludeDeleted: (value: boolean) => void,
  setPaginationModel: React.Dispatch<React.SetStateAction<PaginatedGridInterface>>,
): void => {
  setIncludeDeleted(checked);
  setPaginationModel((current) => ({ ...current, includeDeleted: checked, start: 0, end: current.pageSize }));
};

export const getRowClassName = <T = unknown>(
  params: SuperDataGridRowClassNameParams,
): string => {
  const row = params.row as T & { isDeleted?: boolean };
  return [
    params.indexRelativeToCurrentPage % 2 === 0 ? "even" : "odd",
    ...(row?.isDeleted ? ["deleted"] : []),
  ].join(" ");
};

/** Fetches a server page while ignoring stale responses from earlier requests. */
export const createFetchFunction = async <T>(
  apiCall: (params: GridFetchRequest) => Promise<{ data: unknown; totalDataCount: number }>,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>,
  setRows: React.Dispatch<React.SetStateAction<T[]>>,
  setTotalCount: React.Dispatch<React.SetStateAction<number>>,
  paginationModel: PaginatedGridInterface,
  includeDeleted: boolean,
  activeFilterGroup: Pick<FilterGroup, "logicOperator" | "filters" | "filterQuery">,
  additionalRequestParams: Record<string, unknown> = {},
  requestGuard?: GridRequestGuard,
): Promise<void> => {
  const version = (fetchVersions.get(setRows) ?? 0) + 1;
  fetchVersions.set(setRows, version);
  const requestId = requestGuard?.begin();
  const isLatest = (): boolean =>
    fetchVersions.get(setRows) === version &&
    (requestGuard === undefined || (requestId !== undefined && requestGuard.isLatest(requestId)));

  setLoading(true);
  try {
    const response = await apiCall({
      start: paginationModel.start,
      end: paginationModel.end,
      pageSize: paginationModel.pageSize,
      includeDeleted,
      logicOperator: activeFilterGroup.logicOperator,
      filters: activeFilterGroup.filterQuery ? [] : activeFilterGroup.filters,
      ...(activeFilterGroup.filterQuery ? { filterQuery: activeFilterGroup.filterQuery } : {}),
      ...additionalRequestParams,
    });
    if (!isLatest()) return;
    setRows(response.data as T[]);
    setTotalCount(response.totalDataCount);
  } catch {
    if (!isLatest()) return;
    setRows([]);
    setTotalCount(0);
  } finally {
    if (isLatest()) setLoading(false);
  }
};
