import type { ExpressCheckoutProps } from "@simplishelf/opscards";

export type QaPaymentGatewayConfiguration = Pick<ExpressCheckoutProps, "googlePay" | "paypal" | "razorpay">;

const emptyQaConfiguration: QaPaymentGatewayConfiguration = {
  // UltimateCompany's client seed does not define Google Pay credentials. Google's TEST gateway
  // values are public samples; production merchant configuration must be supplied by the host.
  googlePay: {
    merchantId: "TEST",
    gateway: "example",
    gatewayMerchantId: "exampleGatewayMerchantId",
    environment: "TEST",
    countryCode: "US",
    currencyCode: "USD",
  },
  paypal: {
    clientId: "",
    clientSecret: "",
    webhookId: "",
    environment: "sandbox",
    apiBaseUrl: "https://api-m.sandbox.paypal.com",
  },
  razorpay: {
    keyId: "",
    keySecret: "",
    merchantId: "",
    webhookSecret: "",
    environment: "test",
  },
};

/** Loads QA credentials from the loopback-only Vite dev endpoint; never bundled in static builds. */
export async function loadQaPaymentGatewayConfiguration(): Promise<QaPaymentGatewayConfiguration> {
  if (!import.meta.env.DEV) return emptyQaConfiguration;

  try {
    const response = await fetch("/__qa/payment-gateway-config", { cache: "no-store" });
    if (!response.ok) return emptyQaConfiguration;
    return (await response.json()) as QaPaymentGatewayConfiguration;
  } catch {
    return emptyQaConfiguration;
  }
}
