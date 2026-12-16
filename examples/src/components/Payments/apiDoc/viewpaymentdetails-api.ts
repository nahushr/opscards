import type { ComponentDoc } from "../../../types";

export const viewPaymentDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-payment-details",
  name: "ViewPaymentDetails",
  description: "Full-width read-only payment or refund details with customer addresses, payment breakdown, gateway metadata, and Record activity audit history with prop-driven card icons.",
  tags: ["Payments", "Details", "Refunds", "Gateway", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPaymentData", required: true, description: "Payment or refund record matching PaymentsGrid row schema." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "locale", type: "string", required: false, default: '"en-US"', description: "BCP 47 locale used for currency and timestamp formatting." },
    { name: "icons", type: "ViewPaymentDetailsIcons", required: false, description: "Prop-driven icons for customer, billing/shipping addresses, payment method, settlement breakdown, notes, and audit cards." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid`/`data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewPaymentDetailsProps",
    description: "Complete read-only payment/refund ledger schema.",
    typescriptInterface: `export interface ViewPaymentDetailsProps extends OpsBaseComponentProps {
  detailFields?: readonly OpsViewDetailField[];
  data: ViewPaymentData;
  locale?: string;
  icons?: ViewPaymentDetailsIcons;
}`,
    fields: [
      { name: "data", type: "ViewPaymentData", required: true, description: "Payment status, totals, refunds, gateway JSON payload, and audit actors." },
      { name: "icons", type: "ViewPaymentDetailsIcons", required: false, description: "Optional card header icons." },
    ],
  },
};
