import type { ComponentApiDoc } from "../../../types";

export const completePaymentCardApiDoc: ComponentApiDoc = {
  id: "complete-payment-card",
  name: "CompletePaymentCard",
  badge: "PAYMENT",
  description:
    "Standalone payment checkout card supporting full vs. partial (percentage or fixed) payments, Express Checkout saved cards, new card billing, Cash/Wire/Cheque offline recording, and Google Pay / PayPal express buttons.",
  props: [
    { name: "purchaseOrderId", type: "number", required: true, description: "Target Purchase Order or entity ID." },
    { name: "purchaseOrderNumber", type: "string", required: false, description: "Display order/PO number (e.g. PO-1002)." },
    { name: "vendorNumber", type: "string", required: false, description: "Vendor identifier shown in the card subtitle." },
    { name: "grandTotal", type: "number", required: true, description: "Total order amount." },
    { name: "pendingAmount", type: "number", required: true, description: "Remaining balance due." },
    { name: "insuranceService / insuranceFee / onInsuranceChange", type: "InsuranceService / number / callback", required: false, description: "Adds optional shipment insurance, updates totals from the quote and reports saved selections." },
    { name: "orderSummaryLines", type: "OrderSummaryLine[]", required: false, description: "Host-supplied financial breakdown shown in the shared OrderSummaryCard." },
    { name: "currency", type: "string", required: false, defaultValue: '"USD"', description: "ISO currency code." },
    { name: "customerName", type: "string", required: false, description: "Customer or vendor contact name." },
    { name: "customerEmail", type: "string", required: false, description: "Customer email address." },
    { name: "title", type: "ReactNode", required: false, description: "Optional custom card title." },
    { name: "subtitle", type: "ReactNode", required: false, description: "Optional custom card subtitle." },
    { name: "showHeader", type: "boolean", required: false, defaultValue: "true", description: "Whether to render the card header." },
    { name: "disabledBgCard", type: "boolean", required: false, defaultValue: "false", description: "Removes outer card border/background when embedded in a modal." },
    { name: "loading", type: "boolean", required: false, defaultValue: "false", description: "Controlled loading state." },
    { name: "expressCheckout", type: "ExpressCheckoutProps", required: false, description: "Saved cards and wallet gateway configuration." },
    { name: "onExpressPayment", type: "(provider, payment) => void | CompletePaymentReceipt | Promise<...>", required: false, description: "Handler for Google Pay / PayPal express payments." },
    { name: "onApproveAndPay", type: "(data: CompletePaymentSubmitData) => void | Promise<void>", required: true, description: "Called when Complete Payment is submitted." },
    { name: "testId", type: "string", required: false, defaultValue: '"complete-payment-card"', description: "Root data-test-id prefix." },
  ],
  typeReference: {
    name: "CompletePaymentCardProps",
    summary: "Props for CompletePaymentCard.",
    typescriptInterface: `export interface CompletePaymentCardProps {
  purchaseOrderId: number;
  purchaseOrderNumber?: string;
  vendorNumber?: string;
  grandTotal: number;
  pendingAmount: number;
  insuranceFee?: number;
  orderSummaryLines?: OrderSummaryLine[];
  insuranceService?: InsuranceService;
  onInsuranceChange?: (quote: InsuranceQuote) => void;
  currency?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  locale?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  showHeader?: boolean;
  disabledBgCard?: boolean;
  loading?: boolean;
  onApproveAndPay: (data: CompletePaymentSubmitData) => void | Promise<void>;
  expressCheckout?: ExpressCheckoutProps;
  onExpressPayment?: (
    provider: ExpressPaymentProvider,
    payment: { purchaseOrderId: number; amount: number; remainingAmount: number; grandTotal: number; insuranceFee: number; currency: string; configuration: ExpressCheckoutConfiguration; paypalCapture?: PayPalCaptureDetails },
  ) => void | CompletePaymentReceipt | Promise<void | CompletePaymentReceipt>;
  testId?: string;
}`,
  },
};
