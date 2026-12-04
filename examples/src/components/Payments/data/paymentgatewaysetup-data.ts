import { toast, type ExpressCheckoutConfiguration, type PaymentGatewaySetupProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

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

export const paymentGatewaySetupProps: PaymentGatewaySetupProps = {
  configuration: samplePaymentGatewayConfiguration,
  testId: "payment-gateway-setup-example",
  onChange: (configuration) => {
    logToShowcaseConsole(configuration, "[PaymentGatewaySetup] configurationChange");
    toast.info("Gateway configuration updated in the showcase.");
  },
};

export const createPaymentGatewaySetupProps = (
  configuration: ExpressCheckoutConfiguration,
  update: (next: ExpressCheckoutConfiguration) => void,
): PaymentGatewaySetupProps => ({
  ...paymentGatewaySetupProps,
  configuration,
  onChange: (next) => {
    update(next);
    logToShowcaseConsole(next, "[PaymentGatewaySetup] configurationChange");
  },
});
