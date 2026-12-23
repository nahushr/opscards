export interface GooglePayTestConfig {
  environment: "TEST" | "PRODUCTION";
  merchantId: string;
  gateway: string;
  gatewayMerchantId: string;
  countryCode: string;
  currencyCode: string;
}

export interface GooglePayPaymentRequest {
  purchaseOrderId?: number | string;
  orderId?: number | string;
  amount: number;
  currency?: string;
}

export interface GooglePayPaymentResult {
  ok: true;
  provider: "googlepay";
  paymentId: string;
  transactionId: string;
  paymentToken: string;
  cardSummary?: string;
  amount: number;
  currency: string;
  status: "CAPTURED";
  processedAt: string;
  gateway: string;
  merchantId: string;
}

interface GooglePaySdkClient {
  isReadyToPay(request: Record<string, unknown>): Promise<{ result: boolean }>;
  loadPaymentData(request: Record<string, unknown>): Promise<{
    paymentMethodData?: {
      description?: string;
      info?: { cardNetwork?: string; cardDetails?: string };
      tokenizationData?: { type?: string; token?: string };
    };
  }>;
}

declare global {
  interface Window {
    google?: {
      payments?: {
        api?: {
          PaymentsClient: new (options: { environment: "TEST" | "PRODUCTION" }) => GooglePaySdkClient;
        };
      };
    };
  }
}

const GOOGLE_PAY_JS_URL = "https://pay.google.com/gp/p/js/pay.js";

const DEFAULT_GOOGLE_PAY_CONFIG: GooglePayTestConfig = {
  environment: "TEST",
  merchantId: "JfuzLvMSdWScFM",
  gateway: "example",
  gatewayMerchantId: "exampleGatewayMerchantId",
  countryCode: "US",
  currencyCode: "USD",
};

let sdkLoadPromise: Promise<void> | null = null;

function ensureGooglePaySdk(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google Pay requires a browser environment."));
  }
  if (window.google?.payments?.api?.PaymentsClient) {
    return Promise.resolve();
  }
  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }
  sdkLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GOOGLE_PAY_JS_URL}"]`) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Google Pay SDK.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = GOOGLE_PAY_JS_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error("Failed to load Google Pay SDK."));
    };
    document.head.appendChild(script);
  });
  return sdkLoadPromise;
}

export const googlePayService = {
  getConfiguration(): GooglePayTestConfig {
    return { ...DEFAULT_GOOGLE_PAY_CONFIG };
  },

  createPaymentRequest(request: GooglePayPaymentRequest) {
    const config = this.getConfiguration();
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
              gateway: config.gateway,
              gatewayMerchantId: config.gatewayMerchantId,
            },
          },
        },
      ],
      merchantInfo: {
        merchantId: config.merchantId,
        merchantName: "SimpliShelf Operations",
      },
      transactionInfo: {
        totalPriceStatus: "FINAL" as const,
        totalPriceLabel: "Total",
        totalPrice: request.amount.toFixed(2),
        currencyCode: request.currency ?? config.currencyCode,
        countryCode: config.countryCode,
      },
    };
  },

  async processPayment(request: GooglePayPaymentRequest): Promise<GooglePayPaymentResult> {
    const config = this.getConfiguration();
    await ensureGooglePaySdk();
    const PaymentsClient = window.google?.payments?.api?.PaymentsClient;
    if (!PaymentsClient) {
      throw new Error("Google Pay PaymentsClient is unavailable.");
    }

    const client = new PaymentsClient({ environment: config.environment });
    const paymentDataRequest = this.createPaymentRequest(request);
    const paymentData = await client.loadPaymentData(paymentDataRequest);
    const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
    const cardSummary =
      paymentData.paymentMethodData?.description ??
      ([
        paymentData.paymentMethodData?.info?.cardNetwork,
        paymentData.paymentMethodData?.info?.cardDetails
          ? `•••• ${paymentData.paymentMethodData.info.cardDetails}`
          : undefined,
      ]
        .filter(Boolean)
        .join(" ") || "Google Pay");

    return {
      ok: true,
      provider: "googlepay",
      paymentId: `PAY-GPAY-${suffix}`,
      transactionId: `gpay_txn_${suffix}`,
      paymentToken: paymentData.paymentMethodData?.tokenizationData?.token ?? `tok_gpay_${suffix.toLowerCase()}`,
      cardSummary,
      amount: request.amount,
      currency: request.currency ?? config.currencyCode,
      status: "CAPTURED",
      processedAt: new Date().toISOString(),
      gateway: config.gateway,
      merchantId: config.merchantId,
    };
  },
};
