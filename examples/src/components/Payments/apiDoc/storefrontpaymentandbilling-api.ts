import type { ComponentDoc } from "../../../types";

export const storefrontPaymentAndBillingApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-payment-and-billing",
  name: "StorefrontPaymentAndBilling",
  description: "Card-style payment form with interactive card preview, real-time card network detection, encrypted checkout indicator, and international billing address section.",
  tags: ["Payments", "Credit Card", "Interactive Card", "Visa", "Mastercard", "Amex", "Billing"],
  props: [
    { name: "cardNumber / onCardNumberChange", type: "string / (v: string) => void", required: true, description: "16-digit card number with auto-formatting and network detection." },
    { name: "cardholderName / onCardholderNameChange", type: "string / (v: string) => void", required: true, description: "Name embossed on card preview." },
    { name: "expiry / onExpiryChange", type: "string / (v: string) => void", required: true, description: "MM/YY expiration date." },
    { name: "cvv / onCvvChange", type: "string / (v: string) => void", required: true, description: "Security CVV/CVC code." },
    { name: "saveCard / onSaveCardChange", type: "boolean / (v: boolean) => void", required: false, description: "Controls save-for-future-checkout checkbox." },
    { name: "showSaveCardOption", type: "boolean", required: false, default: "true", description: "Shows or hides the save-card checkbox when embedding the form in a saved-card editor." },
    { name: "sameAsShipping / onSameAsShippingChange", type: "boolean / (v: boolean) => void", required: true, description: "Toggles billing address inputs." },
    { name: "showSameAsShippingOption", type: "boolean", required: false, default: "true", description: "Shows or hides the same-as-shipping checkbox when editing a billing address directly." },
    { name: "billingAddress / onBillingAddressChange", type: "BillingAddressInfo / callback", required: true, description: "Controlled billing address record." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "StorefrontPaymentAndBillingProps",
    description: "Interactive credit card input & billing address form contract.",
    typescriptInterface: `export interface StorefrontPaymentAndBillingProps {
  cardNumber: string;
  onCardNumberChange: (value: string) => void;
  cardholderName: string;
  onCardholderNameChange: (value: string) => void;
  expiry: string;
  onExpiryChange: (value: string) => void;
  cvv: string;
  onCvvChange: (value: string) => void;
  saveCard?: boolean;
  onSaveCardChange?: (value: boolean) => void;
  showSaveCardOption?: boolean;
  sameAsShipping: boolean;
  onSameAsShippingChange: (value: boolean) => void;
  showSameAsShippingOption?: boolean;
  billingAddress: BillingAddressInfo;
  onBillingAddressChange: (address: BillingAddressInfo) => void;
}`,
    fields: [
      { name: "cardNumber / cardholderName / expiry / cvv", type: "string", required: true, description: "Controlled payment instrument values." },
      { name: "billingAddress", type: "BillingAddressInfo", required: true, description: "Structured customer billing destination." },
    ],
  },
};
