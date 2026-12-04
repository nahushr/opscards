import { toast, type CheckoutCartItem, type CheckoutShippingMethod, type StorefrontCheckoutPageProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "./storefrontsavedpaymentmethodcard-data";

export const sampleCheckoutCartItems: readonly CheckoutCartItem[] = [
  {
    id: 1,
    title: "Merino Wool Thermal Base Layer",
    brand: "Smartwool",
    variant: "Large · Heather Grey",
    quantity: 2,
    price: 65.0,
    originalPrice: 85.0,
    imageUrl: "/products/quilted-jacket.jpg",
  },
  {
    id: 2,
    title: "Summit Series Hardshell Technical Jacket",
    brand: "The North Face",
    variant: "Medium · Black",
    quantity: 1,
    price: 175.0,
    originalPrice: 220.0,
    imageUrl: "/products/field-jacket.svg",
  },
];

export const sampleCheckoutShippingMethods: readonly CheckoutShippingMethod[] = [
  {
    id: "standard",
    name: "Standard Ground Delivery",
    carrier: "FedEx Ground / USPS",
    estimate: "3–5 business days",
    price: 12.0,
    isDefault: true,
  },
  {
    id: "express",
    name: "Express 2-Day Air",
    carrier: "UPS 2nd Day Air",
    estimate: "2 business days",
    price: 24.0,
  },
  {
    id: "overnight",
    name: "Priority Overnight",
    carrier: "FedEx Priority Overnight",
    estimate: "Next business morning",
    price: 45.0,
  },
];

export const storefrontCheckoutPageProps: StorefrontCheckoutPageProps = {
  items: sampleCheckoutCartItems,
  shippingMethods: sampleCheckoutShippingMethods,
  expressCheckout: {
    savedPaymentMethods: sampleSavedCards.slice(0, 5),
    savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
    testId: "storefront-checkout-express-checkout",
    onSelectSavedPaymentMethod: (method) => {
      logToShowcaseConsole(`[StorefrontCheckoutPage] selectSavedCard: *${method.last4}`);
      toast.info(`Selected saved card ending in ${method.last4}.`);
    },
  },
  testId: "storefront-checkout-page-example",
  onPlaceOrder: (order) => {
    logToShowcaseConsole(order, "[StorefrontCheckoutPage] placeOrder");
    toast.success(`Order placed successfully · Total: $${order.grandTotal.toFixed(2)}`);
  },
  onBackToCart: () => toast.info("Returning to cart view"),
};
