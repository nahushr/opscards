import type { ComponentDoc } from "../../../types";

export const purchaseOrderGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "purchase-order-grid",
  name: "PurchaseOrderGrid",
  description: "Prop-driven enterprise Purchase Order DataGrid with server pagination/sorting/filtering, header Add/Import actions, saved views CRUD (`defaultViewsOpen`), confirmation dialogs, express checkout, and resource modals.",
  tags: ["Orders", "Purchase Orders", "Procurement", "Resources", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: PurchaseOrderGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddPurchaseOrder / onImportPurchaseOrders", type: "() => void", required: false, description: "Renders built-in teal Create Purchase Order / Import POs header buttons." },
    { name: "columnsConfig", type: "PurchaseOrderGridColumnsConfig", required: false, description: "Subset or extend canonical PO columns (`OpsGridColumnsConfig<PurchaseOrderGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Controlled PO rows when not using `endpoints.fetchData`." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_PURCHASE_ORDER_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "resourceDialog", type: "PurchaseOrderResourcesDialogOptions", required: false, description: "Multi-tab PO resource modal (products, shipments, financials, payments, attachments)." },
    { name: "expressCheckout / onExpressPayment", type: "ExpressCheckout config & callback", required: false, description: "Integrates multi-gateway express settlement from PO rows." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "PurchaseOrderGrid Endpoints & Resource Schema",
    description: "PurchaseOrderGrid View CRUD (`gridType: 'purchaseOrders'`) and mock service contract.",
    typescriptInterface: `export interface PurchaseOrderGridProps extends EntityGridProps {
  columnsConfig?: PurchaseOrderGridColumnsConfig;
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
  expressCheckout?: ExpressCheckoutConfig;
  onAddPurchaseOrder?: () => void;
  onImportPurchaseOrders?: () => void;
  onServerRequest?: (request: PurchaseOrderGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Fetches paginated purchase orders from the backend." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved purchase order views (`gridType: 'purchaseOrders'`)." },
    ],
  },
};
