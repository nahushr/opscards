import type { ComponentApiDoc } from "../../../types";

export const paymentCompletedModalApiDoc: ComponentApiDoc = {
  id: "payment-completed-modal",
  name: "PaymentCompletedModal",
  badge: "PAYMENT",
  description:
    "Animated payment confirmation modal displaying a checkmark badge, captured amount, payment ID, transaction ID, gateway order ID, method, and timestamp.",
  props: [
    { name: "open", type: "boolean", required: true, description: "Controls modal visibility." },
    { name: "onClose", type: "() => void", required: true, description: "Called when the modal is dismissed or Done is clicked." },
    { name: "receipt", type: "PaymentCompletedReceipt | null", required: true, description: "Captured payment receipt payload." },
    { name: "referenceLabel", type: "string", required: false, defaultValue: '"Purchase Order"', description: "Label for the associated order or PO row." },
    { name: "referenceValue", type: "string", required: false, description: "Order or Purchase Order identifier (e.g. PO-1002)." },
    { name: "title", type: "string", required: false, defaultValue: '"Payment Completed"', description: "Modal heading." },
    { name: "subtitle", type: "string", required: false, description: "Optional subtitle rendered below the captured amount." },
    { name: "doneLabel", type: "string", required: false, defaultValue: '"Done"', description: "Primary action button label." },
    { name: "closeButtonLabel", type: "string", required: false, defaultValue: '"Close payment confirmation"', description: "Accessible label for the close icon button." },
    { name: "locale", type: "string", required: false, defaultValue: '"en-US"', description: "Locale for currency and timestamp formatting." },
    { name: "maxWidth", type: "OpsModalMaxWidth", required: false, defaultValue: '"sm"', description: "Maximum modal width." },
    { name: "testId", type: "string", required: false, defaultValue: '"payment-completed-modal"', description: "Root data-test-id prefix." },
  ],
  typeReference: {
    name: "PaymentCompletedModalProps",
    summary: "Props and receipt model for the animated PaymentCompletedModal component.",
    typescriptInterface: `export interface PaymentCompletedReceipt {
  paymentId: string | number;
  transactionId: string;
  gatewayOrderId?: string;
  provider: string;
  methodLabel?: string;
  amount: number;
  currency: string;
  status: string;
  processedAt: string;
}

export interface PaymentCompletedModalProps {
  open: boolean;
  onClose: () => void;
  receipt: PaymentCompletedReceipt | null;
  referenceLabel?: string;
  referenceValue?: string;
  title?: string;
  subtitle?: string;
  doneLabel?: string;
  closeButtonLabel?: string;
  locale?: string;
  maxWidth?: OpsModalMaxWidth;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    relatedTypes: [
      {
        name: "OpsModalMaxWidth",
        definition: `type OpsModalMaxWidth = "xs" | "sm" | "md" | "lg" | "xl" | false;`,
      },
    ],
  },
};
