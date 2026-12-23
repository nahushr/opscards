import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_USER_FILTER_FIELDS,
  toast,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
  type UsersGridProps,
  type UsersGridServerRequest,
} from "@simplishelf/opscards";
import { fetchOrders, fetchUserGroups, filterModelToServerQuery, mockUserService } from "../../../mockservices";
import { ULTIMATE_COMPANY_PERMISSIONS } from "../../../data/ultimateCompanyPermissions";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const usersGridTestId = "users-grid";

/** API endpoints emulated by `usersGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const USERS_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/users/search",
  getViewsUrl: "/api/v1/views?gridType=users",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const usersGridEndpoints: NonNullable<UsersGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "users",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[UsersGrid] POST ${USERS_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockUserService.fetchData(request);
    logToShowcaseConsole(`[UsersGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[UsersGrid] GET ${USERS_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockUserService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[UsersGrid] POST ${USERS_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "users", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockUserService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[UsersGrid] DELETE ${USERS_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockUserService.deleteView(viewId);
  },
};

export const usersGridProps: UsersGridProps = {
  dataTestId: usersGridTestId,
  gridKey: "user-showcase-users-grid",
  endpoints: usersGridEndpoints,
  userGroupCatalog: fetchUserGroups(0, 500),
  orderCatalog: fetchOrders(0, 500),
  permissionCatalog: ULTIMATE_COMPANY_PERMISSIONS,
  filterFields: DEFAULT_USER_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 880,
  height: 960,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[UsersGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[UsersGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[UsersGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[UsersGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[UsersGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: UsersGridServerRequest) => logToShowcaseConsole(`[UsersGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddUser: () => {
    logToShowcaseConsole("[UsersGrid] headerAction: Add User");
    toast.info("Add User clicked");
  },
  onImportUsers: () => {
    logToShowcaseConsole("[UsersGrid] headerAction: Import Users");
    toast.info("Import Users clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[UsersGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`User action "${action}" on #${String(row.id)}`);
  },
};
