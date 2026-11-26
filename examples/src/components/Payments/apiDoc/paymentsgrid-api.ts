import type { ComponentDoc } from "../../../types";

export const paymentsGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "payments-grid",
  name: "PaymentsGrid",
  description: "Enterprise payment operations grid with unified payment details, visual refund indicators, customer source with billing address, gateway metadata dialogs, and saved views CRUD (`getViews`, `addEditView`, `deleteView`, `fetchData`).",
  tags: ["Payments", "Transactions", "Gateway", "Stripe", "Razorpay", "PayPal", "Settlements"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active viewId." },
    { name: "getViews / addEditView / deleteView", type: "View CRUD callbacks", required: false, description: "Saved view list, create/update (by viewId), and deletion endpoints." },
    { name: "rows / labels / imageGalleryLabels", type: "Rows / SuperDataGridLabels / ProductImageGalleryLabels", required: true, description: "Payment rows and required localization labels." },
    { name: "onView", type: "(paymentId: string | number) => void", required: false, description: "Opens a ViewPaymentDetails drawer/modal for the selected payment ID." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler (view, refund, share, export)." },
  ],
  dataSchema: {
    name: "PaymentsGrid Endpoints & Ledger Schema",
    description: "500-transaction mock payment service and saved view CRUD contract.",
    typescriptInterface: `export interface PaymentsGridProps extends EntityGridProps {
  onView?: (paymentId: string | number) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, totalCount }>", required: false, description: "Returns paginated payment and refund records." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved payment filter views." },
    ],
  },
};
