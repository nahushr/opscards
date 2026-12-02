import type { ComponentDoc } from "../../../types";

export const paymentsGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "payments-grid",
  name: "PaymentsGrid",
  description: "Prop-driven payment operations DataGrid with server pagination/sorting/filtering, header Add/Export CTA buttons, saved views CRUD (`defaultViewsOpen`), gateway metadata modals, and nested `filterQuery` support.",
  tags: ["Payments", "Transactions", "Gateway", "Stripe", "Razorpay", "PayPal", "Settlements"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: PaymentsGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddPayment / onExportSettlements", type: "() => void", required: false, description: "Renders built-in teal Add Payment / Export Ledger buttons in the grid header." },
    { name: "columnsConfig", type: "PaymentsGridColumnsConfig", required: false, description: "Subset or extend canonical payment columns (`OpsGridColumnsConfig<PaymentsGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Payment rows when controlled without server `endpoints`." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_PAYMENT_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "onView", type: "(paymentId: string | number) => void", required: false, description: "Opens a ViewPaymentDetails drawer/modal for the selected payment ID." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler (view, refund, share, export)." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "PaymentsGrid Endpoints & Ledger Schema",
    description: "500-transaction mock payment service (`gridType: 'payments'`) and saved view CRUD contract.",
    typescriptInterface: `export interface PaymentsGridProps extends EntityGridProps {
  columnsConfig?: PaymentsGridColumnsConfig;
  onAddPayment?: () => void;
  onExportSettlements?: () => void;
  onServerRequest?: (request: PaymentsGridServerRequest) => void;
  onView?: (paymentId: string | number) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Returns paginated payment and refund records." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved payment filter views (`gridType: 'payments'`)." },
    ],
  },
};
