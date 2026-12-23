import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_PROSPECT_FILTER_FIELDS,
  toast,
  type ProspectFinderGridProps,
  type ProspectFinderGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockProspectService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const prospectFinderGridTestId = "prospect-finder-grid";

/** API endpoints emulated by `prospectFinderGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PROSPECT_FINDER_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/prospects/search",
  getViewsUrl: "/api/v1/views?gridType=prospectFinds",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const prospectFinderGridEndpoints: NonNullable<ProspectFinderGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "prospectFinds",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[ProspectFinderGrid] POST ${PROSPECT_FINDER_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockProspectService.fetchData(request);
    logToShowcaseConsole(`[ProspectFinderGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[ProspectFinderGrid] GET ${PROSPECT_FINDER_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockProspectService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[ProspectFinderGrid] POST ${PROSPECT_FINDER_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "prospectFinds", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockProspectService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[ProspectFinderGrid] DELETE ${PROSPECT_FINDER_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockProspectService.deleteView(viewId);
  },
};

export const prospectFinderGridProps: ProspectFinderGridProps = {
  dataTestId: prospectFinderGridTestId,
  gridKey: "customer-showcase-prospect-finder-grid",
  endpoints: prospectFinderGridEndpoints,
  filterFields: DEFAULT_PROSPECT_FILTER_FIELDS,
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
  onPaginationModelChange: (model) => logToShowcaseConsole(`[ProspectFinderGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[ProspectFinderGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[ProspectFinderGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[ProspectFinderGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[ProspectFinderGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: ProspectFinderGridServerRequest) => logToShowcaseConsole(`[ProspectFinderGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddProspect: () => {
    logToShowcaseConsole("[ProspectFinderGrid] headerAction: Add Prospect");
    toast.info("Add Prospect clicked");
  },
  onImportProspects: () => {
    logToShowcaseConsole("[ProspectFinderGrid] headerAction: Import Prospects");
    toast.info("Import Prospects clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[ProspectFinderGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Prospect action "${action}" on #${String(row.id)}`);
  },
};
