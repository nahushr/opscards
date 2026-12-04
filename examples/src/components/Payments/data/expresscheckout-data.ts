import { type ExpressCheckoutProps, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "./storefrontsavedpaymentmethodcard-data";

export const sampleExpressCheckoutData = {
  savedPaymentMethods: sampleSavedCards.slice(0, 5),
  savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
};

export const expressCheckoutProps: ExpressCheckoutProps = {
  savedPaymentMethods: sampleExpressCheckoutData.savedPaymentMethods,
  savedPaymentMethodLabels: sampleExpressCheckoutData.savedPaymentMethodLabels,
  defaultSavedPaymentMethodId: sampleExpressCheckoutData.savedPaymentMethods[0]?.savedPaymentMethodId,
  testId: "express-checkout-example",
  onSelectSavedPaymentMethod: (method) => {
    logToShowcaseConsole(`[ExpressCheckout] selectSavedPaymentMethod: *${method.last4}`);
    toast.info(`Selected saved card ending in ${method.last4}.`);
  },
  onPaymentMethodChange: (method) =>
    logToShowcaseConsole(`[ExpressCheckout] paymentMethodChange: ${method ? `card *${method.last4}` : "new card"}`),
};
