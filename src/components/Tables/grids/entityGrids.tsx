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

export const SupportGrid = createEntityGrid("support", [
  { field: "number", minWidth: 120 }, { field: "title", flex: 1, minWidth: 240 },
  { field: "state", minWidth: 130 }, { field: "createdAt", type: "dateTime", minWidth: 170 },
  { field: "updatedAt", type: "dateTime", minWidth: 170 }, { field: "comments", type: "number", minWidth: 120 }, commonActionColumn,
]);

export const PermissionsGrid = createEntityGrid("permissions", [
  { field: "permissionId", minWidth: 80 },
  { field: "permissionName", flex: 1.2, minWidth: 200 },
  { field: "permissionCode", flex: 1.1, minWidth: 180 },
  { field: "category", minWidth: 170 },
  { field: "description", flex: 1.6, minWidth: 280 },
  commonActionColumn,
], { category: "badge", description: "longText", actions: "actions" });

export const UserLogsGrid = createEntityGrid("user-logs", [
  { field: "logId", minWidth: 90 },
  { field: "logDetails", flex: 2.2, minWidth: 340 },
  { field: "ipAddress", minWidth: 140 },
  { field: "userAgent", flex: 1.5, minWidth: 240 },
  { field: "sessionId", minWidth: 180 },
  { field: "createdAt", type: "dateTime", minWidth: 180 },
  commonActionColumn,
], { logDetails: "activity", userAgent: "longText", sessionId: "longText", createdAt: "dateTime", actions: "actions" },
{ logDetails: { activity: { actionField: "action", descriptionField: "description", levelField: "logLevel" } } });

export const UsersGrid = createEntityGrid("users", [
  { field: "userId", minWidth: 90 },
  { field: "userDetails", flex: 1.6, minWidth: 320 },
  { field: "role", type: "string", flex: 0.9, minWidth: 150 },
  { field: "userGroups", flex: 1.1, minWidth: 180 },
  { field: "accountStatus", type: "string", flex: 0.9, minWidth: 140 },
  { field: "lastLogin", type: "dateTime", flex: 1.1, minWidth: 170 },
  { field: "createdAt", type: "dateTime", flex: 1.1, minWidth: 170 },
  commonActionColumn,
], { userDetails: "user", userGroups: "badgeList", accountStatus: "badge", lastLogin: "dateTime", createdAt: "dateTime", actions: "actions" });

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
  { field: "promoId", minWidth: 90 },
  { field: "promoDetails", flex: 1.5, minWidth: 260 },
  { field: "pricingRedemption", flex: 1.2, minWidth: 220 },
  { field: "promotionLifecycle", flex: 1.4, minWidth: 250 },
  { field: "createdAt", type: "dateTime", minWidth: 180 },
  commonActionColumn,
], {
  promoDetails: "promotionDetails",
  pricingRedemption: "promotionPricingRedemption",
  promotionLifecycle: "promotionLifecycle",
  createdAt: "dateTime",
  actions: "actions",
});

export const UserGroupGrid = createEntityGrid("user-groups", [
  { field: "id", minWidth: 90 },
  { field: "groupDetails", flex: 1.5, minWidth: 280 },
  { field: "members", type: "number", minWidth: 130 },
  { field: "permissions", flex: 1.2, minWidth: 200 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  commonActionColumn,
], { groupDetails: "titleDescription", members: "countChip", permissions: "badgeList", createdAt: "dateTime", actions: "actions" },
{ groupDetails: { titleDescription: { descriptionField: "description" } } });

export const ProspectFinderGrid = createEntityGrid("prospect-finder", [
  { field: "title", flex: 1.2, minWidth: 240 },
  { field: "address", flex: 1.2, minWidth: 250 },
  { field: "contacted", minWidth: 130 },
  { field: "socialProfiles", minWidth: 200 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  commonActionColumn,
], { title: "titleDescription", address: "address", contacted: "badge", createdAt: "dateTime", actions: "actions" });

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
