import { useEffect, useRef, useState } from "react";
import type {
  GooglePayConfiguration,
  PayPalConfiguration,
  RazorpayConfiguration,
} from "../../../thirdPartyIntegrations";

export type ExpressPaymentProvider = "googlepay" | "paypal" | "razorpay";

export interface ExpressCheckoutConfiguration {
  googlePay: GooglePayConfiguration;
  paypal: PayPalConfiguration;
  razorpay: RazorpayConfiguration;
}

export interface PaymentGatewayOptions {
  googlePay?: Partial<GooglePayConfiguration>;
  paypal?: Partial<PayPalConfiguration>;
  razorpay?: Partial<RazorpayConfiguration>;
  showGooglePay?: boolean;
  showPaypal?: boolean;
  showRazorpay?: boolean;
}

export function usePaymentGatewayConfiguration(
  options?: PaymentGatewayOptions,
): [ExpressCheckoutConfiguration, (value: ExpressCheckoutConfiguration) => void] {
  const [configuration, setConfiguration] = useState<ExpressCheckoutConfiguration>(() => ({
    googlePay: {
      merchantId: "",
      gateway: "",
      gatewayMerchantId: "",
      environment: "TEST",
      countryCode: "US",
      currencyCode: "USD",
      ...options?.googlePay,
    },
    paypal: {
      clientId: "",
      clientSecret: "",
      webhookId: "",
      environment: "sandbox",
      apiBaseUrl: "",
      ...options?.paypal,
    },
    razorpay: {
      keyId: "",
      keySecret: "",
      merchantId: "",
      webhookSecret: "",
      environment: "test",
      ...options?.razorpay,
    },
  }));
  const provided = JSON.stringify({
    googlePay: options?.googlePay,
    paypal: options?.paypal,
    razorpay: options?.razorpay,
  });
  const previous = useRef(provided);

  useEffect(() => {
    if (previous.current === provided) return;
    previous.current = provided;
    const next = JSON.parse(provided) as PaymentGatewayOptions;
    setConfiguration((current) => ({
      googlePay: { ...current.googlePay, ...next.googlePay },
      paypal: { ...current.paypal, ...next.paypal },
      razorpay: { ...current.razorpay, ...next.razorpay },
    }));
  }, [provided]);

  return [configuration, setConfiguration];
}
