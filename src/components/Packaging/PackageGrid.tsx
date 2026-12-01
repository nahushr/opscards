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

export const PACKAGE_GRID_COLUMNS = {
  PACKAGE_DETAILS: "packageDetails",
  PACKAGE_METRICS: "packageMetrics",
  PICKUP_LOCATIONS: "pickupLocations",
  CREATED_BY_USER_INFO: "createdByUserInfo",
  ACTIONS: "actions",
} as const;

export type PackageGridColumn = typeof PACKAGE_GRID_COLUMNS[keyof typeof PACKAGE_GRID_COLUMNS];

export interface PackageGridColumnsConfig {
  visibleColumns?: readonly PackageGridColumn[];
  additionalColumns?: GridColDef[];
}

/** Package metric/location cells are multi-line cards, so rows need to measure their full content. */
export interface PackageGridProps extends EntityGridProps {
  /** Grouped column visibility & additional columns configuration. */
  columnsConfig?: PackageGridColumnsConfig;
  additionalColumns?: GridColDef[];
  /** Strongly-typed list of standard columns to display. */
  visibleColumns?: readonly PackageGridColumn[];
}
export const PackageGrid = forwardRef<HTMLDivElement, PackageGridProps>(function PackageGrid(
  { getRowHeight, getEstimatedRowHeight, columnsConfig, additionalColumns: suppliedAdditionalColumns, visibleColumns: suppliedVisibleColumns, columns, columnOptions, ...props },
  ref,
) {
  const additionalColumns = columnsConfig?.additionalColumns ?? suppliedAdditionalColumns;
  const visibleColumns = columnsConfig?.visibleColumns ?? suppliedVisibleColumns;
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
        labels: {
          title: "Inventory",
          locationSingular: "location",
          locationPlural: "locations",
          productSingular: "product",
          productPlural: "products",
          packageSingular: "package",
          packagePlural: "packages",
          productsLabel: "Products",
          packagesLabel: "Packages",
          unavailableProductSummary: "Product count unavailable",
          incompletePackageSummary: "Package count incomplete",
          unknownCount: "—",
          emptyText: "No locations assigned",
          summarySeparator: " · ",
          inventoryAriaLabel: "Inventory",
          dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
          productCountAtLocationAriaLabel: "{count} products at {location}",
          unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
          packageCountAtLocationAriaLabel: "{count} packages at {location}",
        },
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
    ? [...baseColumns.filter((column) => column.field !== "actions"), ...additionalColumns, ...baseColumns.filter((column) => column.field === "actions")]
    : visibleColumns?.length
      ? baseColumns
      : columns;

  return (
    <PackageGridBase
      {...props}
      columnOptions={{
        ...defaultPackageColumnOptions,
        ...columnOptions,
      }}
      columns={resolvedColumns}
      ref={ref}
      getRowHeight={getRowHeight ?? (() => "auto")}
      getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 184)}
    />
  );
});

PackageGrid.displayName = "PackageGrid";
