import type { ComponentApiDoc } from "../../../types";

export const paymentCompletedCardApiDoc: ComponentApiDoc = {
  id: "payment-completed-card",
  name: "PaymentCompletedCard",
  badge: "PAYMENT",
  description:
    "Animated payment confirmation card displaying a checkmark badge, captured amount, payment ID, transaction ID, gateway order ID, method, and timestamp.",
  props: [
    { name: "receipt", type: "PaymentCompletedReceipt | null", required: true, description: "Captured payment receipt payload." },
    { name: "referenceLabel", type: "string", required: false, defaultValue: '"Purchase Order"', description: "Label for the associated order or PO row." },
    { name: "referenceValue", type: "string", required: false, description: "Order or Purchase Order identifier (e.g. PO-1002)." },
    { name: "title", type: "string", required: false, defaultValue: '"Payment Completed"', description: "Card heading." },
    { name: "subtitle", type: "string", required: false, description: "Optional subtitle rendered below the captured amount." },
    { name: "doneLabel", type: "string", required: false, defaultValue: '"Done"', description: "Primary action button label." },
    { name: "onDone", type: "() => void", required: false, description: "Called when the Done button is clicked." },
    { name: "showDoneButton", type: "boolean", required: false, defaultValue: "Boolean(onDone)", description: "Controls visibility of the footer Done button." },
    { name: "locale", type: "string", required: false, defaultValue: '"en-US"', description: "Locale for currency and timestamp formatting." },
    { name: "disabledBgCard", type: "boolean", required: false, defaultValue: "false", description: "Hides the outer white card background, border, shadow, and padding (e.g. inside a modal)." },
    { name: "className", type: "string", required: false, description: "Optional custom CSS class for the root card." },
    { name: "style", type: "CSSProperties", required: false, description: "Optional inline styles for the root card." },
    { name: "testId", type: "string", required: false, defaultValue: '"payment-completed-card"', description: "Root data-test-id prefix." },
  ],
  typeReference: {
    name: "PaymentCompletedCardProps",
    summary: "Props and receipt model for the animated PaymentCompletedCard component.",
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

export interface PaymentCompletedCardProps {
  receipt: PaymentCompletedReceipt | null;
  referenceLabel?: string;
  referenceValue?: string;
  title?: string;
  subtitle?: string;
  doneLabel?: string;
  onDone?: () => void;
  showDoneButton?: boolean;
  locale?: string;
  disabledBgCard?: boolean;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
  },
};
