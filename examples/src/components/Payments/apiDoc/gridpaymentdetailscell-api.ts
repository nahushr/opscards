import type { ComponentDoc } from "../../../types";

export const gridPaymentDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-payment-details-cell",
  name: "GridPaymentDetailsCell",
  description: "Combined payment financials and instrument cell with Payment vs Refund indicators and clickable Gateway JSON metadata modal.",
  tags: ["Payments", "Financials", "Refunds", "Gateway", "Stripe", "Cell"],
  props: [
    { name: "data", type: "GridPaymentDetailsData", required: true, description: "Payment status, amounts, gateway, card instrument, and metadata payload." },
    { name: "card", type: "boolean", required: false, default: "false", description: "Wraps the cell in an OpsCard surface with borders and padding when true." },
  ],
  dataSchema: {
    name: "GridPaymentDetailsCellProps",
    description: "Payment financials, gateway card summary, and raw JSON metadata dialog data.",
    typescriptInterface: `export interface GridPaymentDetailsCellProps {
  data: GridPaymentDetailsData;
  card?: boolean;
}`,
    fields: [
      { name: "data.paymentStatus / paymentGateway / amountPaid / paymentMetadata", type: "string / number / object", required: true, description: "Transaction amounts and gateway metadata." },
    ],
  },
};
