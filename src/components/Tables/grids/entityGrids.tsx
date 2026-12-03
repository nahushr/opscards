import { forwardRef } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import { StyledDataGrid, type StyledDataGridProps } from "../StyledDataGrid";
import type { SuperDataGridColumnOptions, SuperDataGridColumnType } from "../types";

export interface EntityGridProps extends Omit<StyledDataGridProps, "rows" | "columns"> {
  /** Data is supplied by the host or managed by `fetchData` / `endpoints.fetchData`. */
  rows?: GridValidRowModel[];
  /** Override the entity's sample columns when integrating a real endpoint. */
  columns?: GridColDef[];
  /** Set to show or hide MUI's selectable row checkboxes. */
  checkboxSelection?: boolean;
  /** Hide the outer white background card frame. */
  disabledBgCard?: boolean;
}

const filterFieldTypes: Readonly<Record<string, SuperDataGridColumnType>> = {
  userDetails: "user",
  productDetails: "productDetails",
  companyDetails: "companyDetails",
  contact: "user",
  assignedTo: "user",
  address: "address",
  status: "badge",
  state: "badge",
  source: "badge",
  channel: "badge",
  type: "badge",
  messages: "countChip",
  memberCount: "countChip",
  inventory: "inventoryCounts",
  lastLogin: "dateTime",
  createdAt: "dateTime",
  updatedAt: "dateTime",
  sentAt: "dateTime",
  startDate: "date",
  expiryDate: "date",
  price: "currency",
  actions: "actions",
};

/** Shared adapter: common SuperDataGrid filters, paging, actions, and selection stay prop-controlled. */
export function createEntityGrid(
  gridName: string,
  defaultColumns: GridColDef[],
  defaultColumnTypes: Partial<Record<string, SuperDataGridColumnType>> = {},
  defaultColumnOptions: Partial<Record<string, SuperDataGridColumnOptions>> = {},
) {
  const EntityGrid = forwardRef<HTMLDivElement, EntityGridProps>(function EntityGrid(
    {
      rows = [],
      columns,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      columnTypes,
      columnOptions,
      filterFieldsMode = "merge",
      showToolbar = true,
      showActionsColumn = true,
      dataTestId,
      disabledBgCard = false,
      embeddedFrame,
      ...props
    },
    ref,
  ) {
    return (
      <StyledDataGrid
        {...props}
        ref={ref}
        embeddedFrame={embeddedFrame ?? (disabledBgCard ? false : undefined)}
        rows={rows}
        columns={(columns ?? defaultColumns).map((column) => ({
          ...column,
          headerName: column.headerName ?? props.labels?.columns?.[`${gridName}.${String(column.field)}`],
        }))}
        checkboxSelection={checkboxSelection}
        gridKey={gridKey ?? `opscards-tables-${gridName}`}
        minHeight={minHeight}
        height={height}
        columnTypes={{ ...filterFieldTypes, ...defaultColumnTypes, ...columnTypes }}
        columnOptions={{ ...defaultColumnOptions, ...columnOptions }}
        filterFieldsMode={filterFieldsMode}
        showToolbar={showToolbar}
        showActionsColumn={showActionsColumn}
        dataTestId={dataTestId ?? `opscards-${gridName}-grid`}
      />
    );
  });
  EntityGrid.displayName = `${gridName}Grid`;
  return EntityGrid;
}

const commonActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

export const MessagesGrid = createEntityGrid("messages", [
  { field: "messageId", minWidth: 90 },
  { field: "messageDetails", flex: 1.5, minWidth: 280 },
  { field: "delivery", flex: 1.1, minWidth: 200 },
  { field: "audience", flex: 1.1, minWidth: 200 },
  { field: "channel", minWidth: 130 },
  { field: "status", minWidth: 130 },
  { field: "createdAt", type: "dateTime", minWidth: 180 },
  commonActionColumn,
], {
  messageDetails: "titleDescription",
  delivery: "metricList",
  audience: "audience",
  channel: "badge",
  status: "badge",
  createdAt: "dateTime",
  actions: "actions",
});
