import type { ComponentDoc } from "../../../types";

export const gridPaymentCustomerSourceCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-payment-customer-source-cell",
  name: "GridPaymentCustomerSourceCell",
  description: "Combined payment source, customer identity with avatar, and billing address in one unified cell and card component.",
  tags: ["Payments", "Customer", "Source", "Billing Address", "Cell"],
  props: [
    { name: "data", type: "GridPaymentCustomerSourceData", required: true, description: "Payment entity type, order number, customer contact info, and billing address." },
    { name: "card", type: "boolean", required: false, default: "false", description: "Wraps the cell in an OpsCard surface when true." },
    { name: "showAvatar", type: "boolean", required: false, default: "true", description: "Whether to display the customer avatar." },
  ],
  dataSchema: {
    name: "GridPaymentCustomerSourceCellProps",
    description: "Order reference, customer identity, and billing address summary payload.",
    typescriptInterface: `export interface GridPaymentCustomerSourceCellProps {
  data: GridPaymentCustomerSourceData;
  card?: boolean;
  showAvatar?: boolean;
}`,
    fields: [
      { name: "data.entityType / orderNumber / customerName / billingAddress", type: "string / object", required: true, description: "Source reference and payer profile." },
    ],
  },
};
