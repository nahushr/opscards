import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_USER_GROUP_FILTER_FIELDS,
  toast,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
  type UserGroupGridProps,
  type UserGroupGridServerRequest,
} from "@simplishelf/opscards";
import { fetchOrders, fetchUserGroups, fetchUsers, filterModelToServerQuery, mockUserGroupService } from "../../../mockservices";
import { ULTIMATE_COMPANY_PERMISSIONS } from "../../../data/ultimateCompanyPermissions";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const userGroupGridTestId = "user-group-grid";

/** API endpoints emulated by `userGroupGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const USER_GROUP_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/user-groups/search",
  getViewsUrl: "/api/v1/views?gridType=userGroups",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const userGroupGridEndpoints: NonNullable<UserGroupGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "userGroups",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[UserGroupGrid] POST ${USER_GROUP_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockUserGroupService.fetchData(request);
    logToShowcaseConsole(`[UserGroupGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[UserGroupGrid] GET ${USER_GROUP_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockUserGroupService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[UserGroupGrid] POST ${USER_GROUP_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "userGroups", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockUserGroupService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[UserGroupGrid] DELETE ${USER_GROUP_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockUserGroupService.deleteView(viewId);
  },
};

export const userGroupGridProps: UserGroupGridProps = {
  dataTestId: userGroupGridTestId,
  gridKey: "user-showcase-user-groups-grid",
  endpoints: userGroupGridEndpoints,
  userCatalog: fetchUsers({ start: 0, end: 500 }),
  usersGridProps: {
    permissionCatalog: ULTIMATE_COMPANY_PERMISSIONS,
    userGroupCatalog: fetchUserGroups(0, 500),
    orderCatalog: fetchOrders(0, 500),
  },
  filterFields: DEFAULT_USER_GROUP_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 820,
  height: 900,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[UserGroupGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[UserGroupGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[UserGroupGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[UserGroupGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[UserGroupGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: UserGroupGridServerRequest) => logToShowcaseConsole(`[UserGroupGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddUserGroup: () => {
    logToShowcaseConsole("[UserGroupGrid] headerAction: Add Group");
    toast.info("Add Group clicked");
  },
  onImportUserGroups: () => {
    logToShowcaseConsole("[UserGroupGrid] headerAction: Import Groups");
    toast.info("Import Groups clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[UserGroupGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Group action "${action}" on #${String(row.id)}`);
  },
};
