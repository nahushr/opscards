export type GooglePayEnvironment = "TEST" | "PRODUCTION";

export interface GooglePayConfiguration {
  merchantId: string;
  gateway: string;
  gatewayMerchantId: string;
  environment: GooglePayEnvironment;
  countryCode: string;
  currencyCode: string;
}

export function getGooglePayConfigurationErrors(configuration: GooglePayConfiguration): string[] {
  const errors: string[] = [];
  if (!configuration.gateway.trim()) errors.push("Gateway is required.");
  if (!configuration.gatewayMerchantId.trim()) errors.push("Gateway merchant ID is required.");
  if (configuration.environment === "PRODUCTION" && !configuration.merchantId.trim()) {
    errors.push("A Google Pay merchant ID is required in production.");
  }
  if (!/^[A-Z]{2}$/.test(configuration.countryCode.trim().toUpperCase())) {
    errors.push("Use a two-letter country code.");
  }
  if (!/^[A-Z]{3}$/.test(configuration.currencyCode.trim().toUpperCase())) {
    errors.push("Use a three-letter currency code.");
  }
  return errors;
}

/** Builds the provider request passed to Google Pay's PaymentsClient.loadPaymentData. */
export function buildGooglePayPaymentRequest(
  configuration: GooglePayConfiguration,
  amount: number,
  merchantName = "OpsCards",
): Record<string, unknown> {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Google Pay requires a positive payment amount.");
  }

  const merchantInfo: Record<string, string> = {
    merchantName,
  };
  if (configuration.environment === "PRODUCTION") merchantInfo.merchantId = configuration.merchantId.trim();

  return {
    apiVersion: 2,
    apiVersionMinor: 0,
    allowedPaymentMethods: [
      {
        type: "CARD",
        parameters: {
          allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
          allowedCardNetworks: ["AMEX", "DISCOVER", "MASTERCARD", "VISA"],
        },
        tokenizationSpecification: {
          type: "PAYMENT_GATEWAY",
          parameters: {
            gateway: configuration.gateway.trim(),
            gatewayMerchantId: configuration.gatewayMerchantId.trim(),
          },
        },
      },
    ],
    transactionInfo: {
      totalPriceStatus: "FINAL",
      totalPrice: amount.toFixed(2),
      currencyCode: configuration.currencyCode.trim().toUpperCase(),
      countryCode: configuration.countryCode.trim().toUpperCase(),
    },
    merchantInfo,
  };
}

export interface GooglePayPaymentResult {
  paymentMethod: "googlepay";
  description: string;
  cardNetwork?: string;
  last4?: string;
  token: string;
  raw: Record<string, unknown>;
}

export function loadGooglePayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as unknown as { google?: { payments?: { api?: { PaymentsClient?: unknown } } } }).google?.payments?.api?.PaymentsClient) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://pay.google.com/gp/p/js/pay.js"]');
    if (existing) {
      if ((window as unknown as { google?: { payments?: { api?: { PaymentsClient?: unknown } } } }).google?.payments?.api?.PaymentsClient) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Google Pay script.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://pay.google.com/gp/p/js/pay.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google Pay script."));
    document.head.appendChild(script);
  });
}

export async function processGooglePayPayment(
  configuration: GooglePayConfiguration,
  amount: number,
  merchantName = "OpsCards",
): Promise<GooglePayPaymentResult> {
  const errors = getGooglePayConfigurationErrors(configuration);
  if (errors.length > 0) throw new Error(errors.join(" "));

  await loadGooglePayScript();
  const paymentsApi = (window as unknown as {
    google?: {
      payments?: {
        api?: {
          PaymentsClient?: new (options: { environment: GooglePayEnvironment }) => {
            loadPaymentData: (request: Record<string, unknown>) => Promise<Record<string, unknown>>;
          };
        };
      };
    };
  }).google?.payments?.api;

  const PaymentsClient = paymentsApi?.PaymentsClient;
  if (!PaymentsClient) {
    throw new Error("Google Pay client is not available in this browser.");
  }

  const client = new PaymentsClient({ environment: configuration.environment });
  const paymentRequest = buildGooglePayPaymentRequest(configuration, amount, merchantName);

  const paymentData = await client.loadPaymentData(paymentRequest);
  const paymentMethodData = (paymentData?.paymentMethodData as Record<string, unknown>) ?? {};
  const tokenizationData = (paymentMethodData?.tokenizationData as Record<string, unknown>) ?? {};
  const token = tokenizationData?.token ?? "";
  const info = (paymentMethodData?.info as Record<string, unknown>) ?? {};

  const cardNetwork = typeof info.cardNetwork === "string" ? info.cardNetwork : undefined;
  const last4 = typeof info.cardDetails === "string" ? info.cardDetails : undefined;
  const description = typeof paymentMethodData.description === "string" && paymentMethodData.description
    ? paymentMethodData.description
    : `${cardNetwork ?? "Card"} •••• ${last4 ?? "0000"}`;

  return {
    paymentMethod: "googlepay",
    description,
    cardNetwork,
    last4,
    token: typeof token === "string" ? token : JSON.stringify(token),
    raw: paymentData,
  };
}
