import type { ComponentDoc } from "../../../types";

export const purchaseOrderGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "purchase-order-grid",
  name: "PurchaseOrderGrid",
  description: "Enterprise Purchase Order grid with vendor specifications, delivery dates, assigned leads, resource dialogs, saved views CRUD (`getViews`, `addEditView`, `deleteView`, `fetchData`), and express checkout support.",
  tags: ["Orders", "Purchase Orders", "Procurement", "Resources", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active viewId." },
    { name: "getViews / addEditView / deleteView", type: "View CRUD callbacks", required: false, description: "Saved view list, create/update (by viewId), and deletion endpoints." },
    { name: "rows / labels / imageGalleryLabels", type: "Rows / SuperDataGridLabels / ProductImageGalleryLabels", required: true, description: "Grid rows and required localization labels." },
    { name: "resourceDialog", type: "PurchaseOrderResourcesDialogOptions", required: false, description: "Configures multi-tab PO resource modal (products, shipments, financials, payments, attachments)." },
    { name: "expressCheckout / onExpressPayment", type: "ExpressCheckout config & callback", required: false, description: "Integrates multi-gateway express settlement from PO rows." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler." },
  ],
  dataSchema: {
    name: "PurchaseOrderGrid Endpoints & Resource Schema",
    description: "PurchaseOrderGrid View CRUD and mock service contract.",
    typescriptInterface: `export interface PurchaseOrderGridProps extends EntityGridProps {
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
  expressCheckout?: ExpressCheckoutConfig;
  onExpressPayment?: (payment: unknown) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, totalCount }>", required: false, description: "Fetches paginated purchase orders from the backend." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved purchase order views." },
    ],
  },
};
