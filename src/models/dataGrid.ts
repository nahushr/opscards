import type { GridColDef, GridRowId, GridSortModel, GridValidRowModel } from "@mui/x-data-grid";
import type { SuperDataGridFilterModel } from "../components/Tables/types";

/** Standard badge/status color scale shared across grids and detail cells. */
export type OpsGridBadgeColor =
  | "slate"
  | "blue"
  | "teal"
  | "green"
  | "amber"
  | "orange"
  | "purple"
  | "rose";

/** Standard pagination, filter, and sort query parameters for server-backed data grids. */
export interface OpsDataGridQuery {
  page: number;
  pageSize: number;
  filterModel?: SuperDataGridFilterModel;
  sortModel?: GridSortModel;
}

/** Standard paginated result returned by server-backed grid fetch callbacks. */
export interface OpsDataGridResult<TRow extends GridValidRowModel = GridValidRowModel> {
  rows: readonly TRow[];
  rowCount: number;
}

/** Serializable snapshot of controlled grid query state emitted via `onServerRequest`. */
export interface OpsServerGridRequest {
  page: number;
  pageSize: number;
  sortModel: GridSortModel;
  filterModel: SuperDataGridFilterModel;
}

/** Shared column visibility and extra-column extension configuration for entity grids. */
export interface OpsGridColumnsConfig<TColumn extends string = string> {
  visibleColumns?: readonly TColumn[];
  additionalColumns?: GridColDef[];
}

/** Shared row-expansion configuration for master/detail grids. */
export interface OpsExpandableGridConfig {
  showExpander?: boolean;
  expandedIds?: readonly GridRowId[];
  onExpandedIdsChange?: (ids: readonly GridRowId[]) => void;
}

/** Policy/rich-HTML modal metadata shared by grid columns and detail dialogs. */
export interface OpsGridPolicyInfo {
  title?: string;
  subtitle?: string;
  html?: string | null;
  emptyValue?: string;
}

/** Policy text & labels bundle passed to entity grid rows. */
export interface OpsGridTerms {
  returnPolicyTitle?: string;
  returnPolicySubtitle?: string;
  returnPolicyEmpty?: string;
  warrantyTitle?: string;
  warrantySubtitle?: string;
  warrantyEmpty?: string;
}
