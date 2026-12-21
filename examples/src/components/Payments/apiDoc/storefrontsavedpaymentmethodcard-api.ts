import type { ComponentDoc } from "../../../types";

export const storefrontSavedPaymentMethodCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-saved-payment-method-card",
  name: "StorefrontSavedPaymentMethodCard",
  description: "Saved payment wallet card with revealable demo card numbers, editable payment details, default card toggle, and international billing information.",
  tags: ["Wallet", "Saved Cards", "Billing Address", "Storefront", "Payments"],
  props: [
    { name: "labels", type: "StorefrontSavedPaymentMethodCardLabels", required: true, description: "All visible card, address, action, and accessible labels, including brand names." },
    { name: "methods", type: "StorefrontSavedPaymentMethodCardData[]", required: false, description: "Array of saved methods rendered as responsive wallet cards." },
    { name: "method / card", type: "StorefrontSavedPaymentMethodCardData", required: false, description: "Single saved card data object." },
    { name: "onEdit", type: "(method: StorefrontSavedPaymentMethodCardData) => void", required: false, description: "Called when the built-in card edit dialog opens." },
    { name: "onSaveEdit", type: "(method: StorefrontSavedPaymentMethodCardData) => void", required: false, description: "Receives the locally updated saved-card data when the edit form is saved." },
    { name: "onMakeDefault", type: "(method: StorefrontSavedPaymentMethodCardData) => void", required: false, description: "Marks the selected saved method as default." },
    { name: "onRemove / onDelete", type: "(method: StorefrontSavedPaymentMethodCardData) => void", required: false, description: "Removes the saved card from the wallet." },
    { name: "busy / actionsDisabled", type: "boolean / boolean", required: false, description: "Pending state and global action lock." },
  ],
  dataSchema: {
    name: "StorefrontSavedPaymentMethodCardProps",
    description: "Saved wallet instruments and international billing address contract.",
    typescriptInterface: `export interface StorefrontSavedPaymentMethodCardProps {
  labels: StorefrontSavedPaymentMethodCardLabels;
  methods?: readonly StorefrontSavedPaymentMethodCardData[];
  method?: StorefrontSavedPaymentMethodCardData;
  onEdit?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onSaveEdit?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onMakeDefault?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onRemove?: (method: StorefrontSavedPaymentMethodCardData) => void;
  busy?: boolean;
  actionsDisabled?: boolean;
}`,
    fields: [
      { name: "methods[]", type: "StorefrontSavedPaymentMethodCardData[]", required: false, description: "Saved credit/debit card wallet entries with masked last4, expiry, and billingAddress." },
      { name: "labels", type: "StorefrontSavedPaymentMethodCardLabels", required: true, description: "Localized button labels and card brand strings." },
    ],
  },
};
