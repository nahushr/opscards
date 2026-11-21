import type React from "react";
import type { AppButtonProps } from "../Primitives/inputs";
import type {
  GridColDef,
  GridColumnVisibilityModel,
  GridRowModel,
} from "@mui/x-data-grid";
import type { SuperDataGridColumnMenuOption } from "./types";
import type {
  GridDensityType,
  FilterGroup,
} from "./StyledDataGrid";

/**
 * Marker slot for the compatibility adapter. SuperDataGrid owns the rendered
 * toolbar; this object carries the host's controlled state and callbacks.
 */
export interface SimpleToolbarProps {
  density?: GridDensityType;
  onDensityChange?: (density: GridDensityType) => void;
  columns?: GridColDef[];
  onFiltersChange?: (filterGroup: FilterGroup) => void;
  activeFilterGroup?: FilterGroup;
  rows?: GridRowModel[];
  onExport?: () => void;
  includeDeleted?: boolean;
  onIncludeDeletedChange?: (includeDeleted: boolean) => void;
  columnVisibilityModel?: GridColumnVisibilityModel;
  additionalColumnVisibilityOptions?: readonly SuperDataGridColumnMenuOption[];
  onColumnVisibilityChange?: (model: GridColumnVisibilityModel) => void;
  visibleColumnFields?: string[];
  hideIncludeDeleted?: boolean;
  hideExport?: boolean;
  hideFilter?: boolean;
  hideColumns?: boolean;
  onClearSelection?: () => void;
  selectionCount?: number;
  onResetToDefault?: () => void | Promise<void>;
  customActionButtons?: React.ReactNode;
  startActionButtons?: React.ReactNode;
  bulkActionItems?: React.ReactNode;
  bulkActionTestId?: string;
  bulkActionColor?: AppButtonProps["color"];
  bulkActionActiveVariant?: AppButtonProps["variant"];
  bulkActionActiveColor?: AppButtonProps["color"];
  bulkActionLabel?: string;
  hostActionsPlacement?: "trailing" | "above";
}

const SimpleToolbar = (): null => null;

export default SimpleToolbar;
