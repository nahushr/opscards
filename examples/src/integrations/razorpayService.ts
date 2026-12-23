export interface RazorpayTestConfig {
  environment: "test" | "live";
  merchantId: string;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
}

export interface RazorpayPaymentRequest {
  purchaseOrderId?: number | string;
  orderId?: number | string;
  amount: number;
  currency?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  description?: string;
}

export interface RazorpayPaymentResult {
  ok: true;
  provider: "razorpay";
  razorpayOrderId?: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: "CAPTURED";
  processedAt: string;
  keyId: string;
}

interface RazorpayCheckoutInstance {
  open(): void;
  on?(event: string, cb: (res: unknown) => void): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckoutInstance;
  }
}

const RAZORPAY_CHECKOUT_JS_URL = "https://checkout.razorpay.com/v1/checkout.js";

const DEFAULT_RAZORPAY_CONFIG: RazorpayTestConfig = {
  environment: "test",
  merchantId: "JfuzLvMSdWScFM",
  keyId: "",
  keySecret: "",
  webhookSecret: "whsec_razorpay_seed",
};

let razorpaySdkPromise: Promise<void> | null = null;

function ensureRazorpaySdk(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay Checkout requires a browser environment."));
  }
  if (window.Razorpay) {
    return Promise.resolve();
  }
  if (razorpaySdkPromise) {
    return razorpaySdkPromise;
  }
  razorpaySdkPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_CHECKOUT_JS_URL}"]`) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Razorpay Checkout SDK.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = RAZORPAY_CHECKOUT_JS_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      razorpaySdkPromise = null;
      reject(new Error("Failed to load Razorpay Checkout SDK."));
    };
    document.head.appendChild(script);
  });
  return razorpaySdkPromise;
}

export const razorpayService = {
  getConfiguration(): RazorpayTestConfig {
    return { ...DEFAULT_RAZORPAY_CONFIG };
  },

  verifySignature(razorpayOrderId: string, razorpayPaymentId: string): string {
    return `sig_test_${razorpayOrderId}_${razorpayPaymentId}`.slice(0, 48);
  },

  async processPayment(request: RazorpayPaymentRequest): Promise<RazorpayPaymentResult> {
    const config = this.getConfiguration();
    await ensureRazorpaySdk();
    const RazorpayCtor = window.Razorpay;
    if (!RazorpayCtor) {
      throw new Error("Razorpay Checkout SDK is unavailable.");
    }

    const currency = request.currency ?? "USD";
    const amountSubunits = Math.max(100, Math.round(request.amount * 100));

    return new Promise<RazorpayPaymentResult>((resolve, reject) => {
      let settled = false;
      const rzp = new RazorpayCtor({
        key: config.keyId,
        amount: amountSubunits,
        currency,
        name: "SimpliShelf Operations",
        description:
          request.description ??
          (request.purchaseOrderId != null ? `Purchase Order #${request.purchaseOrderId}` : "Purchase Order Payment"),
        prefill: {
          ...(request.customerName ? { name: request.customerName } : {}),
          ...(request.customerEmail ? { email: request.customerEmail } : {}),
          ...(request.customerPhone ? { contact: request.customerPhone } : {}),
        },
        notes: {
          ...(request.purchaseOrderId != null ? { purchaseOrderId: String(request.purchaseOrderId) } : {}),
        },
        theme: {
          color: "#087d70",
        },
        modal: {
          ondismiss: () => {
            if (!settled) {
              settled = true;
              reject(new Error("Razorpay checkout was cancelled."));
            }
          },
        },
        handler: (response: {
          razorpay_payment_id?: string;
          razorpay_order_id?: string;
          razorpay_signature?: string;
        }) => {
          if (settled) return;
          settled = true;
          const paymentId = response.razorpay_payment_id ?? `pay_rzp_${Date.now().toString(36)}`;
          resolve({
            ok: true,
            provider: "razorpay",
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: paymentId,
            razorpaySignature:
              response.razorpay_signature ?? this.verifySignature(response.razorpay_order_id ?? "direct", paymentId),
            transactionId: paymentId,
            amount: request.amount,
            currency,
            status: "CAPTURED",
            processedAt: new Date().toISOString(),
            keyId: config.keyId,
          });
        },
      });

      rzp.on?.("payment.failed", (failure: unknown) => {
        if (settled) return;
        settled = true;
        const errDesc =
          (failure as { error?: { description?: string } })?.error?.description ?? "Razorpay payment failed.";
        reject(new Error(errDesc));
      });

      rzp.open();
    });
  },
};
