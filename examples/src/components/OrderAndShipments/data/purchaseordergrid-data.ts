import {
  DEFAULT_PURCHASE_ORDER_FILTER_FIELDS,
  toast,
  type PurchaseOrderGridProps,
  type PurchaseOrderGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockPaymentService, mockProductService, mockPurchaseOrderService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryProductGridOptions } from "../../FulfillmentCenters/data/pickuplocationgrid-data";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { sampleOrderSummaryLabels } from "./ordersummarycard-data";

export const purchaseOrderGridTestId = "purchase-order-grid";

/** API endpoints emulated by `purchaseOrderGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PURCHASE_ORDER_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/purchase-orders/search",
  getViewsUrl: "/api/v1/views?gridType=purchaseOrders",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const purchaseOrderResourceDialogLabels = {
  titleTemplate: "Purchase order · {purchaseOrderNumber}",
  tabsAriaLabel: "Purchase order resources",
  productsTab: "Products",
  shipmentsTab: "Shipments",
  financialsTab: "Financials",
  financialsTitle: "Purchase Order Summary",
  paymentsTab: "Payments",
  attachmentsTab: "Attachments",
  closeButtonLabel: "Close purchase order resources",
  noProducts: "No products are attached to this purchase order.",
  noShipments: "No shipment plans are available for this purchase order.",
  noFinancials: "Financial details are unavailable.",
  noPayments: "No payments are recorded for this purchase order.",
  noAttachments: "No attachments are available for this purchase order.",
  attachmentFallbackName: "Purchase order attachment",
  downloadAttachment: "Download",
  paymentReference: "Reference",
  paymentMethod: "Payment method",
  paymentDate: "Payment date",
  financials: sampleOrderSummaryLabels,
};

export const purchaseOrderResourceShipmentLabels = sampleFulfillmentShipmentLabels;

export const purchaseOrderGridEndpoints: NonNullable<PurchaseOrderGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "purchaseOrders",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[PurchaseOrderGrid] POST ${PURCHASE_ORDER_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockPurchaseOrderService.fetchData(request);
    logToShowcaseConsole(`[PurchaseOrderGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[PurchaseOrderGrid] GET ${PURCHASE_ORDER_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockPurchaseOrderService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] POST ${PURCHASE_ORDER_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "purchaseOrders", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockPurchaseOrderService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] DELETE ${PURCHASE_ORDER_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockPurchaseOrderService.deleteView(viewId);
  },
};

export const purchaseOrderGridProps: PurchaseOrderGridProps = {
  dataTestId: purchaseOrderGridTestId,
  gridKey: "order-showcase-purchase-order-grid",
  endpoints: purchaseOrderGridEndpoints,
  filterFields: DEFAULT_PURCHASE_ORDER_FILTER_FIELDS,
  resourceDialog: {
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
      rows: mockProductService.getAllRowsSnapshot().slice(0, 6),
    },
    paymentGrid: {
      rows: mockPaymentService.getAllRowsSnapshot().slice(0, 6),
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
  onPaginationModelChange: (model) => logToShowcaseConsole(`[PurchaseOrderGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[PurchaseOrderGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[PurchaseOrderGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[PurchaseOrderGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[PurchaseOrderGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: PurchaseOrderGridServerRequest) => logToShowcaseConsole(`[PurchaseOrderGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddPurchaseOrder: () => {
    logToShowcaseConsole("[PurchaseOrderGrid] headerAction: Create Purchase Order");
    toast.info("Create Purchase Order clicked");
  },
  onImportPurchaseOrders: () => {
    logToShowcaseConsole("[PurchaseOrderGrid] headerAction: Import POs");
    toast.info("Import Purchase Orders clicked");
  },
  onView: (id) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] view: #${String(id)}`);
    toast.info(`Viewing PO #${String(id)}`);
  },
  onEdit: (id) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] edit: #${String(id)}`);
    toast.info(`Editing PO #${String(id)}`);
  },
  onApprovePurchaseOrder: (data) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] approve: PO #${data.purchaseOrderId}`);
    toast.success(`PO #${data.purchaseOrderId} approved!`);
  },
  onRejectPurchaseOrder: (id) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] reject: PO #${id}`);
  },
  onTogglePurchaseOrder: (id) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] toggle: PO #${id}`);
    toast.info(`Toggled active state for PO #${id}`);
  },
};
