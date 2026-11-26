import { useEffect, useState } from "react";
import { StorefrontCheckoutPage, ToastContainer, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleCheckoutCartItems,
  sampleCheckoutShippingMethods,
} from "../data/storefrontcheckoutpage-data";
import {
  sampleSavedCards,
  sampleSavedPaymentMethodLabels,
} from "../data/storefrontsavedpaymentmethodcard-data";
import { runGatewayQaCheck } from "../integrations";
import {
  loadQaPaymentGatewayConfiguration,
  type QaPaymentGatewayConfiguration,
} from "../qaPaymentGatewayConfiguration";

export default function StorefrontCheckoutPageExample(): JSX.Element {
  const [configuration, setConfiguration] = useState<QaPaymentGatewayConfiguration | null>(null);

  useEffect(() => {
    let active = true;
    void loadQaPaymentGatewayConfiguration().then((settings) => {
      if (active) setConfiguration(settings);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!configuration) return <p>Loading local QA gateway settings…</p>;

  return (
    <>
      <StorefrontCheckoutPage
        items={sampleCheckoutCartItems}
        shippingMethods={sampleCheckoutShippingMethods}
        expressCheckout={{
          ...configuration,
          showConfiguration: true,
          savedPaymentMethods: sampleSavedCards.slice(0, 5),
          savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
          onSelectSavedPaymentMethod: (method) => {
            logToShowcaseConsole(`[StorefrontCheckoutPage] selectSavedCard: *${method.last4}`);
            toast.info(`Selected saved card ending in ${method.last4}.`);
          },
          onPay: async (provider, providerConfiguration) => {
            logToShowcaseConsole(`[StorefrontCheckoutPage] expressPay: ${provider}`);
            try {
              toast.success(await runGatewayQaCheck(provider, providerConfiguration, 343.15));
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "The gateway QA check failed.");
            }
          },
        }}
        onPlaceOrder={(order) => {
          logToShowcaseConsole(order, "[StorefrontCheckoutPage] placeOrder");
          toast.success(
            `Order placed successfully! Payment Method: ${order.payment.method.toUpperCase()} · Total: $${order.grandTotal.toFixed(2)}`,
          );
        }}
        onBackToCart={() => {
          logToShowcaseConsole("[StorefrontCheckoutPage] backToCart");
          toast.info("Storefront: Returning to cart view");
        }}
      />
      <ToastContainer closeButtonAriaLabel="Close notification" autoClose={6000} />
    </>
  );
}
