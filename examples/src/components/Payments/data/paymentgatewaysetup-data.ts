import type { ExpressCheckoutConfiguration } from "@simplishelf/opscards";

export const samplePaymentGatewayConfiguration: ExpressCheckoutConfiguration = {
  googlePay: {
    merchantId: "TEST",
    gateway: "example",
    gatewayMerchantId: "exampleGatewayMerchantId",
    environment: "TEST",
    countryCode: "US",
    currencyCode: "USD",
  },
  paypal: {
    clientId: "sb-client-demo",
    clientSecret: "",
    webhookId: "",
    environment: "sandbox",
    apiBaseUrl: "https://api-m.sandbox.paypal.com",
  },
  razorpay: {
    keyId: "rzp_test_demo",
    keySecret: "",
    merchantId: "",
    webhookSecret: "",
    environment: "test",
  },
};
