import { forwardRef } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import { StyledDataGrid, type StyledDataGridProps } from "../StyledDataGrid";
import type { SuperDataGridColumnOptions, SuperDataGridColumnType } from "../types";

export interface EntityGridProps extends Omit<StyledDataGridProps, "rows" | "columns"> {
  /** Data is supplied by the host; every grid supports controlled server data. */
  rows: GridValidRowModel[];
  /** Override the entity's sample columns when integrating a real endpoint. */
  columns?: GridColDef[];
  /** Set to show or hide MUI's selectable row checkboxes. */
  checkboxSelection?: boolean;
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
  defaultColumnOptions: SuperDataGridColumnOptions = {},
) {
  const EntityGrid = forwardRef<HTMLDivElement, EntityGridProps>(function EntityGrid(
    {
      rows,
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
      ...props
    },
    ref,
  ) {
    return (
      <StyledDataGrid
        {...props}
        ref={ref}
        rows={rows}
        columns={(columns ?? defaultColumns).map((column) => ({
          ...column,
          headerName: column.headerName ?? props.labels.columns[`${gridName}.${String(column.field)}`],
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

export const SupportGrid = createEntityGrid("support", [
  { field: "number", minWidth: 120 }, { field: "title", flex: 1, minWidth: 240 },
  { field: "state", minWidth: 130 }, { field: "createdAt", type: "dateTime", minWidth: 170 },
  { field: "updatedAt", type: "dateTime", minWidth: 170 }, { field: "comments", type: "number", minWidth: 120 }, commonActionColumn,
]);

export const PermissionsGrid = createEntityGrid("permissions", [
  { field: "permissionId", minWidth: 100 }, { field: "permissionName", flex: 1, minWidth: 210 },
  { field: "permissionCode", minWidth: 180 }, { field: "category", minWidth: 170 },
]);

export const UserLogsGrid = createEntityGrid("user-logs", [
  { field: "logId", minWidth: 100 }, { field: "logDetails", flex: 1, minWidth: 240 },
  { field: "ipAddress", minWidth: 150 }, { field: "userAgent", minWidth: 200 },
  { field: "sessionId", minWidth: 160 }, { field: "createdAt", type: "dateTime", minWidth: 170 },
]);

export const UsersGrid = createEntityGrid("users", [
  { field: "userId", minWidth: 100 },
  { field: "userDetails", flex: 1.3, minWidth: 240 },
  { field: "role", type: "string", minWidth: 140 },
  { field: "userGroups", minWidth: 180 },
  { field: "accountStatus", type: "string", minWidth: 150 },
  { field: "createdAt", type: "dateTime", minWidth: 180 },
  commonActionColumn,
], { userDetails: "user", userGroups: "badgeList", accountStatus: "badge", createdAt: "dateTime", actions: "actions" });

export const LeadsGrid = createEntityGrid("leads", [
  { field: "companyDetails", flex: 1.2, minWidth: 210 },
  { field: "contact", flex: 1.15, minWidth: 220 },
  { field: "source", minWidth: 130 },
  { field: "stage", minWidth: 140 },
  { field: "assignedTo", minWidth: 190 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  commonActionColumn,
], { companyDetails: "companyDetails", contact: "user", source: "badge", stage: "badge", assignedTo: "user", createdAt: "dateTime", actions: "actions" });

export const PromoGrid = createEntityGrid("promos", [
  { field: "name", flex: 1.1, minWidth: 220 },
  { field: "promoCode", minWidth: 130 },
  { field: "discountValue", type: "number", minWidth: 130 },
  { field: "status", minWidth: 130 },
  { field: "startDate", type: "date", minWidth: 150 },
  { field: "expiryDate", type: "date", minWidth: 150 },
  commonActionColumn,
], { discountValue: "currency", status: "badge", startDate: "date", expiryDate: "date", actions: "actions" });

export const UserGroupGrid = createEntityGrid("user-groups", [
  { field: "id", minWidth: 110 },
  { field: "groupDetails", flex: 1.2, minWidth: 240 },
  { field: "members", type: "number", minWidth: 130 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  commonActionColumn,
], { groupDetails: "titleDescription", members: "countChip", createdAt: "dateTime", actions: "actions" });

export const ProspectFinderGrid = createEntityGrid("prospect-finder", [
  { field: "title", flex: 1.2, minWidth: 240 },
  { field: "address", flex: 1.2, minWidth: 250 },
  { field: "contacted", minWidth: 130 },
  { field: "socialProfiles", minWidth: 200 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  commonActionColumn,
], { title: "titleDescription", address: "address", contacted: "badge", createdAt: "dateTime", actions: "actions" });

export const MessagesGrid = createEntityGrid("messages", [
  { field: "subject", flex: 1.25, minWidth: 250 },
  { field: "recipient", flex: 1, minWidth: 210 },
  { field: "channel", minWidth: 125 },
  { field: "status", minWidth: 125 },
  { field: "sentAt", type: "dateTime", minWidth: 175 },
  commonActionColumn,
], { subject: "titleDescription", recipient: "email", channel: "badge", status: "badge", sentAt: "dateTime", actions: "actions" });
