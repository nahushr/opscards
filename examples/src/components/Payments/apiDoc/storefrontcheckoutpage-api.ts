import type { ComponentDoc } from "../../../types";

export const storefrontCheckoutPageApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-checkout-page",
  name: "StorefrontCheckoutPage",
  description: "Full storefront checkout experience with express wallets (Google Pay, PayPal, Razorpay), saved cards, delivery options, billing details, and order summary.",
  tags: ["Checkout", "Payments", "Storefront", "Google Pay", "PayPal", "Razorpay"],
  props: [
    { name: "items", type: "CheckoutCartItem[]", required: false, description: "Cart line items with thumbnails, titles, variants, quantities, and prices." },
    { name: "shippingMethods", type: "CheckoutShippingMethod[]", required: false, description: "Customer-facing shipping tiers and rates." },
    { name: "currency / taxRate", type: "string / number", required: false, description: "Display currency and regional sales tax multiplier." },
    { name: "initialShippingAddress", type: "Partial<CheckoutAddress>", required: false, description: "Prefilled shipping destination." },
    { name: "onPlaceOrder", type: "(payload) => void | Promise<void>", required: false, description: "Receives verified contact, addresses, shipping speed, payment method, and computed total." },
    { name: "expressCheckout", type: "ExpressCheckoutProps", required: false, description: "Controls saved cards and gateway options (Google Pay, PayPal, Razorpay)." },
    { name: "onBackToCart", type: "() => void", required: false, description: "Navigation handler back to the shopping cart." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "StorefrontCheckoutPageProps",
    description: "Storefront cart, shipping methods, express checkout integration, and order submission payload.",
    typescriptInterface: `export interface StorefrontCheckoutPageProps {
  items?: readonly CheckoutCartItem[];
  shippingMethods?: readonly CheckoutShippingMethod[];
  currency?: string;
  taxRate?: number;
  expressCheckout?: ExpressCheckoutProps;
  onPlaceOrder?: (order: unknown) => void | Promise<void>;
  onBackToCart?: () => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "items[] / shippingMethods[]", type: "arrays", required: false, description: "Cart items and carrier speed options." },
      { name: "expressCheckout", type: "ExpressCheckoutProps", required: false, description: "Saved payment methods + gateway setup & handlers." },
    ],
  },
};
