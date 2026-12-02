import type { ComponentDoc } from "../../../types";

export const expressCheckoutApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "express-checkout",
  name: "ExpressCheckout",
  description: "Choose a saved payment method, enter a new credit card & billing address, or settle with accelerated digital wallets.",
  tags: ["Payments", "Saved Cards", "Billing", "Express Checkout"],
  props: [
    { name: "visible", type: "boolean", required: false, default: "true", description: "Show or hide express checkout." },
    { name: "savedPaymentMethods", type: "StorefrontSavedPaymentMethodCardData[]", required: false, description: "Saved wallet cards offered for quick selection." },
    { name: "savedPaymentMethodLabels", type: "StorefrontSavedPaymentMethodCardLabels", required: false, description: "Optional label overrides for saved card rows." },
    { name: "selectedSavedPaymentMethodId", type: "number | string | null", required: false, description: "Controlled selected saved card ID; null selects new card entry." },
    { name: "onSelectSavedPaymentMethod", type: "(method: StorefrontSavedPaymentMethodCardData) => void", required: false, description: "Callback fired when choosing a saved card." },
    { name: "paymentAndBilling", type: "StorefrontPaymentAndBillingProps", required: false, description: "Controlled card & billing address state when entering a new card." },
    { name: "onPaymentMethodChange", type: "(method | null) => void", required: false, description: "Receives selected card or null when switching to new card." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "ExpressCheckoutProps",
    description: "Saved wallet selection + controlled card entry contract.",
    typescriptInterface: `export interface ExpressCheckoutProps {
  visible?: boolean;
  savedPaymentMethods?: readonly StorefrontSavedPaymentMethodCardData[];
  savedPaymentMethodLabels?: StorefrontSavedPaymentMethodCardLabels;
  selectedSavedPaymentMethodId?: number | string | null;
  onSelectSavedPaymentMethod?: (method: StorefrontSavedPaymentMethodCardData) => void;
  paymentAndBilling?: StorefrontPaymentAndBillingProps;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "savedPaymentMethods", type: "StorefrontSavedPaymentMethodCardData[]", required: false, description: "List of saved payment instruments." },
      { name: "paymentAndBilling", type: "StorefrontPaymentAndBillingProps", required: false, description: "New card and billing form props." },
    ],
  },
};
