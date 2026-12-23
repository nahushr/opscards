import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_PERMISSION_FILTER_FIELDS,
  toast,
  type PermissionsGridProps,
  type PermissionsGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockPermissionService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const permissionsGridTestId = "permissions-grid";

/** API endpoints emulated by `permissionsGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PERMISSIONS_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/permissions/search",
  getViewsUrl: "/api/v1/views?gridType=permissions",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const permissionsGridEndpoints: NonNullable<PermissionsGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "permissions",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[PermissionsGrid] POST ${PERMISSIONS_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockPermissionService.fetchData(request);
    logToShowcaseConsole(`[PermissionsGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[PermissionsGrid] GET ${PERMISSIONS_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockPermissionService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[PermissionsGrid] POST ${PERMISSIONS_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "permissions", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockPermissionService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PermissionsGrid] DELETE ${PERMISSIONS_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockPermissionService.deleteView(viewId);
  },
};

export const permissionsGridProps: PermissionsGridProps = {
  dataTestId: permissionsGridTestId,
  gridKey: "user-showcase-permissions-grid",
  endpoints: permissionsGridEndpoints,
  filterFields: DEFAULT_PERMISSION_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  codeChipColor: "#0f766e",
  categoryChipColors: {
    "User Management": "#2563eb",
    "Address Management": "#0891b2",
    "Client Management": "#7c3aed",
    "Lead Management": "#d97706",
    "Marketing (Promos)": "#db2777",
    "Product Management": "#15803d",
    "Package Management": "#b45309",
    "Logistics (Pickup Locations)": "#0f766e",
    "Purchase Management": "#4f46e5",
    "Customer Order Management": "#0284c7",
    "Shipment Management": "#0d9488",
    "Payment Management": "#6d28d9",
    "Reporting": "#be123c",
    "System Admin": "#475569",
  },
  minHeight: 720,
  height: 820,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[PermissionsGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[PermissionsGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[PermissionsGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[PermissionsGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[PermissionsGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: PermissionsGridServerRequest) => logToShowcaseConsole(`[PermissionsGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddPermission: () => {
    logToShowcaseConsole("[PermissionsGrid] headerAction: Add Permission");
    toast.info("Add Permission clicked");
  },
  onImportPermissions: () => {
    logToShowcaseConsole("[PermissionsGrid] headerAction: Import Permissions");
    toast.info("Import Permissions clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[PermissionsGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Permission action "${action}" on #${String(row.id)}`);
  },
};
