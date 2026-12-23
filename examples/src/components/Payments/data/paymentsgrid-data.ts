import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_PAYMENT_FILTER_FIELDS,
  toast,
  type PaymentsGridProps,
  type PaymentsGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockPaymentService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const paymentsGridTestId = "payments-grid";

/** API endpoints emulated by `paymentsGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PAYMENTS_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/payments/search",
  getViewsUrl: "/api/v1/views?gridType=payments",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const paymentsGridEndpoints: NonNullable<PaymentsGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "payments",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[PaymentsGrid] POST ${PAYMENTS_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockPaymentService.fetchData(request);
    logToShowcaseConsole(`[PaymentsGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[PaymentsGrid] GET ${PAYMENTS_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockPaymentService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[PaymentsGrid] POST ${PAYMENTS_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "payments", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockPaymentService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PaymentsGrid] DELETE ${PAYMENTS_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockPaymentService.deleteView(viewId);
  },
};

export const paymentsGridProps: PaymentsGridProps = {
  dataTestId: paymentsGridTestId,
  gridKey: "payments-showcase-payments-grid",
  endpoints: paymentsGridEndpoints,
  filterFields: DEFAULT_PAYMENT_FILTER_FIELDS,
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
  onPaginationModelChange: (model) => logToShowcaseConsole(`[PaymentsGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[PaymentsGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[PaymentsGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[PaymentsGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[PaymentsGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: PaymentsGridServerRequest) => logToShowcaseConsole(`[PaymentsGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddPayment: () => {
    logToShowcaseConsole("[PaymentsGrid] headerAction: Add Payment");
    toast.info("Add Payment clicked");
  },
  onExportSettlements: () => {
    logToShowcaseConsole("[PaymentsGrid] headerAction: Export Ledger");
    toast.info("Export Ledger clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[PaymentsGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Payment action "${action}" on #${String(row.id)}`);
  },
};

export const samplePaymentsGridPreviewRows = mockPaymentService.getAllRowsSnapshot().slice(0, 5);
