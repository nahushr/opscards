import type { ComponentDoc } from "../../../types";

export const orderGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "order-grid",
  name: "OrderGrid",
  description: "Enterprise customer storefront order administration grid with order status, customer details, grand total, shipping destination, saved views CRUD (`getViews`, `addEditView`, `deleteView`, `fetchData`), and server DB filtering.",
  tags: ["Orders", "Checkout", "Storefront", "Sales", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring viewId." },
    { name: "getViews / addEditView / deleteView", type: "View CRUD callbacks", required: false, description: "Saved view list, create/update (by viewId), and deletion endpoints." },
    { name: "rows / labels / imageGalleryLabels", type: "Rows / SuperDataGridLabels / ProductImageGalleryLabels", required: true, description: "Order rows and required localization labels." },
    { name: "resourceDialog", type: "PurchaseOrderResourcesDialogOptions", required: false, description: "Resource inspection dialog options." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler." },
  ],
  dataSchema: {
    name: "OrderGrid Endpoints & Filter Schema",
    description: "500-order mock service and saved view CRUD endpoint schema.",
    typescriptInterface: `export interface OrderGridProps extends EntityGridProps {
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, totalCount }>", required: false, description: "Queries paginated storefront orders." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved order views." },
    ],
  },
};
