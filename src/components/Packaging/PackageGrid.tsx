import { forwardRef } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";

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

/** Package metric/location cells are multi-line cards, so rows need to measure their full content. */
export interface PackageGridProps extends EntityGridProps { additionalColumns?: GridColDef[] }
export const PackageGrid = forwardRef<HTMLDivElement, PackageGridProps>(function PackageGrid(
  { getRowHeight, getEstimatedRowHeight, additionalColumns, columns, ...props },
  ref,
) {
  return (
    <PackageGridBase
      {...props}
      columns={additionalColumns?.length ? [...(columns ?? packageColumns).filter(column => column.field !== "actions"), ...additionalColumns, ...(columns ?? packageColumns).filter(column => column.field === "actions")] : columns}
      ref={ref}
      getRowHeight={getRowHeight ?? (() => "auto")}
      getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 184)}
    />
  );
});

PackageGrid.displayName = "PackageGrid";
