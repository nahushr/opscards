import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_USER_LOG_FILTER_FIELDS,
  toast,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
  type UserLogsGridProps,
  type UserLogsGridServerRequest,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockUserLogService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const userLogsGridTestId = "user-logs-grid";

/** API endpoints emulated by `userLogsGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const USER_LOGS_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/user-logs/search",
  getViewsUrl: "/api/v1/views?gridType=userLogs",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const userLogsGridEndpoints: NonNullable<UserLogsGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "userLogs",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[UserLogsGrid] POST ${USER_LOGS_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockUserLogService.fetchData(request);
    logToShowcaseConsole(`[UserLogsGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[UserLogsGrid] GET ${USER_LOGS_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockUserLogService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[UserLogsGrid] POST ${USER_LOGS_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "userLogs", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockUserLogService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[UserLogsGrid] DELETE ${USER_LOGS_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockUserLogService.deleteView(viewId);
  },
};

export const userLogsGridProps: UserLogsGridProps = {
  dataTestId: userLogsGridTestId,
  gridKey: "user-showcase-user-logs-grid",
  endpoints: userLogsGridEndpoints,
  filterFields: DEFAULT_USER_LOG_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 720,
  height: 820,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[UserLogsGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[UserLogsGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[UserLogsGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[UserLogsGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[UserLogsGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: UserLogsGridServerRequest) => logToShowcaseConsole(`[UserLogsGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddLog: () => {
    logToShowcaseConsole("[UserLogsGrid] headerAction: Log Event");
    toast.info("Log Event clicked");
  },
  onExportLogs: () => {
    logToShowcaseConsole("[UserLogsGrid] headerAction: Export Logs");
    toast.info("Export Logs clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[UserLogsGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Log action "${action}" on #${String(row.id)}`);
  },
};
