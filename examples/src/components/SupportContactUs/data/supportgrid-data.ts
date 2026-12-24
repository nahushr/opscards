import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_SUPPORT_FILTER_FIELDS,
  toast,
  type SupportGridProps,
  type SupportGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockSupportService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const supportGridTestId = "support-grid";

/** API endpoints emulated by `supportGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const SUPPORT_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/support/tickets/search",
  getViewsUrl: "/api/v1/views?gridType=support",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const supportGridEndpoints: NonNullable<SupportGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "support",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[SupportGrid] POST ${SUPPORT_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockSupportService.fetchData(request);
    logToShowcaseConsole(`[SupportGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[SupportGrid] GET ${SUPPORT_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockSupportService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[SupportGrid] POST ${SUPPORT_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "support", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockSupportService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[SupportGrid] DELETE ${SUPPORT_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockSupportService.deleteView(viewId);
  },
};

export const supportGridProps: SupportGridProps = {
  dataTestId: supportGridTestId,
  gridKey: "support-contact-us-showcase-grid",
  endpoints: supportGridEndpoints,
  filterFields: DEFAULT_SUPPORT_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 440,
  height: 760,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[SupportGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[SupportGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[SupportGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[SupportGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[SupportGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: SupportGridServerRequest) => logToShowcaseConsole(`[SupportGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddTicket: () => {
    logToShowcaseConsole("[SupportGrid] headerAction: New Ticket");
    toast.info("New Support Ticket clicked");
  },
  onExportTickets: () => {
    logToShowcaseConsole("[SupportGrid] headerAction: Export Tickets");
    toast.info("Export Tickets clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[SupportGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Ticket action "${action}" on #${String(row.id)}`);
  },
};
