import { createContext, useContext, type ReactNode } from "react";
import type {
  GridColDef,
  GridColumnVisibilityModel,
  GridDensity,
  GridPaginationModel,
  GridValidRowModel,
} from "@mui/x-data-grid";
import type {
  SuperDataGridActionButtonsConfig,
  SuperDataGridExportRequest,
  SuperDataGridAllDataFetcher,
  SuperDataGridFilterModel,
  SuperDataGridView,
  SuperDataGridToolbarFeature,
  SuperDataGridColumnMenuOption,
  SuperDataGridLabels,
} from "../types";

export interface SuperDataGridContextValue {
  labels: SuperDataGridLabels;
  dataTestId?: string;
  columns: GridColDef[];
  beforeTable?: ReactNode;
  toolbarActions?: ReactNode;
  toolbarActionsPlacement?: "trailing" | "above";
  onResetToDefault?: () => void | Promise<void>;
  rows: GridValidRowModel[];
  density: GridDensity;
  onDensityChange: (density: GridDensity) => void;
  filterModel: SuperDataGridFilterModel;
  filterMode: "client" | "server";
  paginationMode: "client" | "server";
  paginationModel: GridPaginationModel;
  pageSizeOptions: number[];
  getAllData?: SuperDataGridAllDataFetcher;
  onExport?: (request: SuperDataGridExportRequest) => void;
  views: readonly SuperDataGridView[];
  selectedViewId: string | null;
  viewsOpen: boolean;
  embedded: boolean;
  hideViews: boolean;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  actionButtons?: SuperDataGridActionButtonsConfig;
  toolbarFeatures?: readonly SuperDataGridToolbarFeature[];
  onToolbarActionClick?: (feature: SuperDataGridToolbarFeature) => void;
  additionalColumnVisibilityOptions?: readonly SuperDataGridColumnMenuOption[];
  checkboxSelection: boolean;
  includeDeleted: boolean;
  selectionLabel: string;
  showIncludeDeleted: boolean;
  onIncludeDeletedChange?: (includeDeleted: boolean) => void;
  selectionCount: number;
  bulkDeleteLabel: string;
  canBulkDelete: boolean;
  onBulkDelete: () => Promise<void>;
  onHeaderSelectionIntent: (selecting: boolean) => void;
  onClearSelection: () => void;
  columnVisibilityModel: GridColumnVisibilityModel;
  onColumnVisibilityModelChange: (
    model: GridColumnVisibilityModel,
  ) => void;
  onFilterClick: () => void;
  onToggleViews: () => void;
}

export const SuperDataGridContext =
  createContext<SuperDataGridContextValue | null>(null);

export function useSuperDataGridLabels(): SuperDataGridLabels {
  const value = useContext(SuperDataGridContext);
  if (value == null) throw new Error();
  return value.labels;
}
