import type { ComponentDoc } from "../../../types";

export const orderGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "order-grid",
  name: "OrderGrid",
  description: "Prop-driven customer storefront order DataGrid with server pagination/filtering/sorting, header Add/Import buttons, saved views CRUD (`defaultViewsOpen`), multi-tab resource inspection, and nested `filterQuery` support.",
  tags: ["Orders", "Checkout", "Storefront", "Sales", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: OrderGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddOrder / onImportOrders", type: "() => void", required: false, description: "Renders built-in teal Add Order / Import Orders header buttons." },
    { name: "columnsConfig", type: "OrderGridColumnsConfig", required: false, description: "Subset or extend canonical order columns (`OpsGridColumnsConfig<OrderGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Controlled order rows when not using `endpoints.fetchData`." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_ORDER_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "resourceDialog", type: "PurchaseOrderResourcesDialogOptions", required: false, description: "Five-tab resource inspection modal (labels optional)." },
    { name: "onView / onEdit / onCancel / onShare / onAction", type: "callbacks", required: false, description: "Row action handlers." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "OrderGrid Endpoints & Filter Schema",
    description: "500-order mock service (`gridType: 'orders'`) and saved view CRUD contract.",
    typescriptInterface: `export interface OrderGridProps extends EntityGridProps {
  columnsConfig?: OrderGridColumnsConfig;
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
  onAddOrder?: () => void;
  onImportOrders?: () => void;
  onServerRequest?: (request: OrderGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated storefront orders with flat & nested `filterModel` and active `viewId`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved order views (`gridType: 'orders'`)." },
    ],
  },
};
