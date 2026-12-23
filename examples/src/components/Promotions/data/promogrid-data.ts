import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_PROMO_FILTER_FIELDS,
  toast,
  type PromoGridProps,
  type PromoGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockPromoService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const promoGridTestId = "promo-grid";

/** API endpoints emulated by `promoGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PROMO_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/promos/search",
  getViewsUrl: "/api/v1/views?gridType=promos",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const promoGridEndpoints: NonNullable<PromoGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "promos",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[PromoGrid] POST ${PROMO_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockPromoService.fetchData(request);
    logToShowcaseConsole(`[PromoGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[PromoGrid] GET ${PROMO_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockPromoService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[PromoGrid] POST ${PROMO_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "promos", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockPromoService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PromoGrid] DELETE ${PROMO_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockPromoService.deleteView(viewId);
  },
};

export const promoGridProps: PromoGridProps = {
  dataTestId: promoGridTestId,
  gridKey: "promotions-showcase-promo-grid",
  endpoints: promoGridEndpoints,
  filterFields: DEFAULT_PROMO_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 960,
  height: 1020,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[PromoGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[PromoGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[PromoGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[PromoGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[PromoGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: PromoGridServerRequest) => logToShowcaseConsole(`[PromoGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddPromo: () => {
    logToShowcaseConsole("[PromoGrid] headerAction: Add Promotion");
    toast.info("Add Promotion clicked");
  },
  onImportPromos: () => {
    logToShowcaseConsole("[PromoGrid] headerAction: Import Promos");
    toast.info("Import Promos clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[PromoGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Promotion action "${action}" on #${String(row.id)}`);
  },
};
