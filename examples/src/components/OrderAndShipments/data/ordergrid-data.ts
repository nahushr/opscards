import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_ORDER_FILTER_FIELDS,
  toast,
  type OrderGridProps,
  type OrderGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockOrderService, mockPaymentService, mockProductService, mockInsuranceService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryProductGridOptions } from "../../FulfillmentCenters/data/pickuplocationgrid-data";

export const orderGridTestId = "order-grid";

/** API endpoints emulated by `orderGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const ORDER_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/orders/search",
  getViewsUrl: "/api/v1/views?gridType=orders",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const orderGridEndpoints: NonNullable<OrderGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "orders",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[OrderGrid] POST ${ORDER_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockOrderService.fetchData(request);
    logToShowcaseConsole(`[OrderGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[OrderGrid] GET ${ORDER_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockOrderService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[OrderGrid] POST ${ORDER_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "orders", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockOrderService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[OrderGrid] DELETE ${ORDER_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockOrderService.deleteView(viewId);
  },
};

export const orderGridProps: OrderGridProps = {
  dataTestId: orderGridTestId,
  gridKey: "order-showcase-order-grid",
  insuranceService: mockInsuranceService,
  endpoints: orderGridEndpoints,
  filterFields: DEFAULT_ORDER_FILTER_FIELDS,
  resourceDialog: {
    financialsCard: false,
    financialIcons: {
      products: "items",
      discount: "sell",
      packaging: "package",
      shipping: "shipping",
      "service-fee": "pricing",
      subtotal: "financials",
      tax: "financials",
      total: "financials",
    },
    productGrid: {
      ...pickupLocationInventoryProductGridOptions,
      rows: (row) => {
        const allProducts = mockProductService.getAllRowsSnapshot();
        const res = (row.purchaseOrderResources ?? row.orderResources) as { productCount?: number } | undefined;
        const count = Array.isArray(row.products) ? row.products.length : Number(res?.productCount ?? 2);
        if (count <= 0) return [];
        const offset = Number(row.storefrontOrderId ?? row.orderId ?? row.id ?? 0) % Math.max(1, allProducts.length - count);
        return allProducts.slice(offset, offset + count);
      },
    },
    maxWidth: "xl",
  },
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 900,
  height: 1100,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[OrderGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[OrderGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[OrderGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[OrderGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[OrderGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: OrderGridServerRequest) => logToShowcaseConsole(`[OrderGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddOrder: () => {
    logToShowcaseConsole("[OrderGrid] headerAction: Add Order");
    toast.info("Add Order clicked");
  },
  onImportOrders: () => {
    logToShowcaseConsole("[OrderGrid] headerAction: Import Orders");
    toast.info("Import Orders clicked");
  },
  onView: (id) => {
    logToShowcaseConsole(`[OrderGrid] view: #${String(id)}`);
    toast.info(`Viewing order #${String(id)}`);
  },
  onEdit: (id) => {
    logToShowcaseConsole(`[OrderGrid] edit: #${String(id)}`);
    toast.info(`Editing order #${String(id)}`);
  },
  onCancel: (id) => {
    logToShowcaseConsole(`[OrderGrid] cancel: #${String(id)}`);
    toast.warning(`Order #${String(id)} marked cancelled`);
  },
  onShare: (id) => {
    logToShowcaseConsole(`[OrderGrid] share: #${String(id)}`);
    toast.success(`Share link copied for #${String(id)}`);
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[OrderGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
  },
};

export const sampleOrderGridPreviewRows = mockOrderService.getAllRowsSnapshot().slice(0, 5);
