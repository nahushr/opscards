import {
  DEFAULT_PURCHASE_ORDER_FILTER_FIELDS,
  toast,
  type PurchaseOrderGridProps,
  type PurchaseOrderGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import {
  filterModelToServerQuery,
  mockPaymentService,
  figuralInsuranceService,
  mockProductService,
  mockPurchaseOrderService,
  mockShipmentService,
} from "../../../mockservices";
import { googlePayService, paypalService } from "../../../integrations";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryProductGridOptions } from "../../FulfillmentCenters/data/pickuplocationgrid-data";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "../../Payments/data/storefrontsavedpaymentmethodcard-data";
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
  insuranceService: figuralInsuranceService,
  endpoints: purchaseOrderGridEndpoints,
  filterFields: DEFAULT_PURCHASE_ORDER_FILTER_FIELDS,
  resourceDialog: {
    onUploadAttachments: async (row, files) => {
      logToShowcaseConsole(`[PurchaseOrderGrid] upload ${files.length} attachment(s) for PO #${row.purchaseOrderId}`);
      return files.map((file) => ({ id: `${file.name}-${file.lastModified}`, fileName: file.name, fileSize: file.size, mimeType: file.type, url: URL.createObjectURL(file) }));
    },
    onDeleteAttachment: async (row, attachment) => {
      if (typeof attachment.url === "string" && attachment.url.startsWith("blob:")) URL.revokeObjectURL(attachment.url);
      logToShowcaseConsole(`[PurchaseOrderGrid] delete attachment ${attachment.fileName ?? ""} from PO #${row.purchaseOrderId}`);
    },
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
      variantDetails: {
        ...pickupLocationInventoryProductGridOptions.variantDetails,
        quantityVisible: true,
        quantityEditable: false,
      },
      rows: (row) => {
        const allProducts = mockProductService.getAllRowsSnapshot();
        const poId = Number(row.purchaseOrderId ?? 0);
        const resources = row.purchaseOrderResources as { productCount?: number } | undefined;
        const poProducts = Array.isArray(row.products) ? (row.products as Array<Record<string, unknown>>) : [];
        const count = Number(resources?.productCount ?? poProducts.length);
        if (count <= 0) return [];
        const offset = poId % Math.max(1, allProducts.length - count);
        return allProducts.slice(offset, offset + count).map((catalogRow, itemIdx) => {
          const poLine = poProducts[itemIdx];
          const poLinePrice = Number(poLine?.pricePerUnit ?? 0);
          const poLineQty = Number(poLine?.quantity ?? 0);
          const rawVariants = Array.isArray(catalogRow.variants) ? catalogRow.variants : [];
          return {
            ...catalogRow,
            variants: rawVariants.map((variant: Record<string, unknown>, vIdx: number) => {
              const catalogPrice = Number(variant.price ?? 45);
              // Negotiated PO price & quantity per (purchaseOrderId, productId, variant)
              const negotiatedPrice = poLinePrice > 0
                ? Number((poLinePrice + vIdx * 3.5).toFixed(2))
                : Number((catalogPrice * (0.68 + ((poId + vIdx) % 5) * 0.03)).toFixed(2));
              const orderedQuantity = poLineQty > 0
                ? poLineQty + vIdx * 4
                : 10 + ((poId + itemIdx * 3 + vIdx * 5) % 35);
              return {
                ...variant,
                price: negotiatedPrice,
                discount: 0,
                quantity: orderedQuantity,
              };
            }),
          };
        });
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
  canToggle: true,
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
    logToShowcaseConsole(`[PurchaseOrderGrid] approve (no payment): PO #${data.purchaseOrderId}`);
    toast.success(`PO #${data.purchaseOrderId} approved!`);
  },
  onCompletePayment: async (data) => {
    const placedShipments = await mockShipmentService.placeShippoOrderForPurchaseOrder(data as unknown as Record<string, unknown>);
    logToShowcaseConsole(
      placedShipments.map((s) => ({ shipmentId: s.shipmentId, tracking: s.shippoTrackingNumber, tx: s.shippoTransactionId })),
      `[PurchaseOrderGrid] completePayment + Shippo order placed for PO #${data.purchaseOrderId}`,
    );
    toast.success(`PO #${data.purchaseOrderId} paid · Shippo order placed (${placedShipments[0]?.shippoTrackingNumber ?? "ready"})`);
  },
  onStartReturnSubmit: async (payload) => {
    const allShipments = mockShipmentService.getAllRowsSnapshot();
    const target = allShipments.find((s) => s.sourceNumber === payload.orderNumber) ?? allShipments[0];
    if (target) {
      const created = await mockShipmentService.createReturnWithShippo(target, payload);
      logToShowcaseConsole(created, `[PurchaseOrderGrid] Shippo return order created (${created.shipmentNumber})`);
    }
  },
  expressCheckout: {
    showGooglePay: true,
    showPaypal: true,
    showRazorpay: false,
    googlePay: googlePayService.getConfiguration(),
    paypal: paypalService.getConfiguration(),
    savedPaymentMethods: sampleSavedCards.slice(0, 5),
    savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
  },
  onExpressPayment: async (provider, payment) => {
    await mockShipmentService.placeShippoOrderForPurchaseOrder({
      purchaseOrderId: payment.purchaseOrderId,
      insuranceFee: payment.insuranceFee,
    });
    if (provider === "googlepay") {
      const result = await googlePayService.processPayment(payment);
      logToShowcaseConsole(result, `[PurchaseOrderGrid] googlepay test payment`);
      return {
        paymentId: result.paymentId,
        transactionId: result.transactionId,
        provider: "Google Pay",
        methodLabel: result.cardSummary ? `Google Pay (${result.cardSummary})` : "Google Pay",
        amount: result.amount,
        currency: result.currency,
        status: result.status,
        processedAt: result.processedAt,
      };
    }
    const capture = payment.paypalCapture;
    if (capture) {
      logToShowcaseConsole(capture, `[PurchaseOrderGrid] paypal sandbox capture`);
      return {
        paymentId: capture.captureId,
        transactionId: capture.captureId,
        gatewayOrderId: capture.orderId,
        provider: "PayPal",
        methodLabel: capture.payerEmail ? `PayPal (${capture.payerEmail})` : "PayPal Sandbox",
        amount: payment.amount,
        currency: payment.currency,
        status: capture.status || "CAPTURED",
        processedAt: capture.createTime ?? new Date().toISOString(),
      };
    }
    const result = await paypalService.processPayment(payment);
    logToShowcaseConsole(result, `[PurchaseOrderGrid] paypal test payment`);
    return {
      paymentId: result.captureId,
      transactionId: result.transactionId,
      gatewayOrderId: result.paypalOrderId,
      provider: "PayPal",
      methodLabel: "PayPal Sandbox",
      amount: result.amount,
      currency: result.currency,
      status: result.status,
      processedAt: result.processedAt,
    };
  },
  onRejectPurchaseOrder: async (id) => {
    const matching = mockShipmentService.getAllRowsSnapshot().filter((s) => s.sourceId === Number(id));
    for (const shipment of matching) {
      await mockShipmentService.cancelShipmentWithShippo(shipment);
    }
    logToShowcaseConsole(`[PurchaseOrderGrid] reject & cancel Shippo shipments: PO #${id}`);
  },
  onTogglePurchaseOrder: (id) => {
    logToShowcaseConsole(`[PurchaseOrderGrid] toggle: PO #${id}`);
    toast.info(`Toggled active state for PO #${id}`);
  },
};
