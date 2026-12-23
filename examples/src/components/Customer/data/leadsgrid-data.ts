import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_LEAD_FILTER_FIELDS,
  toast,
  type LeadsGridProps,
  type LeadsGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockLeadService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const leadsGridTestId = "leads-grid";

/** API endpoints emulated by `leadsGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const LEADS_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/leads/search",
  getViewsUrl: "/api/v1/views?gridType=leads",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const leadsGridEndpoints: NonNullable<LeadsGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "leads",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[LeadsGrid] POST ${LEADS_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockLeadService.fetchData(request);
    logToShowcaseConsole(`[LeadsGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[LeadsGrid] GET ${LEADS_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockLeadService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[LeadsGrid] POST ${LEADS_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "leads", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockLeadService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[LeadsGrid] DELETE ${LEADS_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockLeadService.deleteView(viewId);
  },
};

export const leadsGridProps: LeadsGridProps = {
  dataTestId: leadsGridTestId,
  gridKey: "customer-showcase-leads-grid",
  endpoints: leadsGridEndpoints,
  filterFields: DEFAULT_LEAD_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 900,
  height: 900,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[LeadsGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[LeadsGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[LeadsGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[LeadsGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[LeadsGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: LeadsGridServerRequest) => logToShowcaseConsole(`[LeadsGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddLead: () => {
    logToShowcaseConsole("[LeadsGrid] headerAction: Add Lead");
    toast.info("Add Lead clicked");
  },
  onImportLeads: () => {
    logToShowcaseConsole("[LeadsGrid] headerAction: Import Leads");
    toast.info("Import Leads clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[LeadsGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Lead action "${action}" on #${String(row.id)}`);
  },
};
