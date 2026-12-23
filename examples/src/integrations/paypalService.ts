export interface PayPalTestConfig {
  environment: "sandbox" | "live";
  clientId: string;
  clientSecret: string;
  sandboxUrl: string;
  sandboxRegion: string;
  businessEmail: string;
  webhookId: string;
  apiBaseUrl: string;
}

export interface PayPalPaymentRequest {
  purchaseOrderId?: number | string;
  orderId?: number | string;
  amount: number;
  currency?: string;
}

export interface PayPalPaymentResult {
  ok: true;
  provider: "paypal";
  paypalOrderId: string;
  captureId: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: "CAPTURED";
  processedAt: string;
  environment: "sandbox" | "live";
  payerEmail?: string;
}

interface PayPalSdkNamespace {
  FUNDING?: { PAYPAL?: string };
  Buttons?: (options: {
    fundingSource?: string;
    style?: Record<string, unknown>;
    createOrder: (_data: unknown, actions: { order: { create: (payload: unknown) => Promise<string> } }) => Promise<string>;
    onApprove: (
      data: { orderID?: string },
      actions: {
        order: {
          capture: () => Promise<{
            id?: string;
            status?: string;
            create_time?: string;
            payer?: { email_address?: string };
            purchase_units?: Array<{
              payments?: { captures?: Array<{ id?: string; status?: string; create_time?: string }> };
            }>;
          }>;
        };
      },
    ) => Promise<void>;
    onError?: (err: unknown) => void;
    onCancel?: () => void;
  }) => { render: (container: HTMLElement) => Promise<void>; close?: () => Promise<void> | void };
}

declare global {
  interface Window {
    paypal?: PayPalSdkNamespace;
  }
}

const DEFAULT_PAYPAL_CONFIG: PayPalTestConfig = {
  environment: "sandbox",
  clientId: "",
  clientSecret: "",
  sandboxUrl: "https://sandbox.paypal.com",
  sandboxRegion: "US",
  businessEmail: "sb-43aisq52683268@business.example.com",
  webhookId: "WH-SEED-SANDBOX-001",
  apiBaseUrl: "https://api-m.sandbox.paypal.com",
};

const loadedPayPalScripts = new Map<string, Promise<PayPalSdkNamespace>>();

export function ensurePayPalSdk(clientId: string, currency = "USD"): Promise<PayPalSdkNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("PayPal SDK requires a browser environment."));
  }
  const key = `${clientId}:${currency}`;
  if (window.paypal?.Buttons) {
    return Promise.resolve(window.paypal);
  }
  const existingPromise = loadedPayPalScripts.get(key);
  if (existingPromise) return existingPromise;

  const promise = new Promise<PayPalSdkNamespace>((resolve, reject) => {
    const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=${encodeURIComponent(currency)}&intent=capture&components=buttons`;
    const existingScript = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener("load", () => {
        if (window.paypal?.Buttons) resolve(window.paypal);
        else reject(new Error("PayPal SDK loaded without Buttons."));
      }, { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Failed to load PayPal SDK.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => {
      if (window.paypal?.Buttons) resolve(window.paypal);
      else reject(new Error("PayPal SDK loaded without Buttons."));
    };
    script.onerror = () => {
      loadedPayPalScripts.delete(key);
      reject(new Error("Failed to load PayPal SDK."));
    };
    document.head.appendChild(script);
  });
  loadedPayPalScripts.set(key, promise);
  return promise;
}

export const paypalService = {
  getConfiguration(): PayPalTestConfig {
    return { ...DEFAULT_PAYPAL_CONFIG };
  },

  ensureSdk(currency = "USD"): Promise<PayPalSdkNamespace> {
    return ensurePayPalSdk(DEFAULT_PAYPAL_CONFIG.clientId, currency);
  },

  async createOrder(request: PayPalPaymentRequest): Promise<{ id: string; status: "CREATED"; amount: string; currency: string }> {
    const suffix = Math.random().toString(36).slice(2, 10).toUpperCase();
    return {
      id: `PAYPAL-ORD-${suffix}`,
      status: "CREATED",
      amount: request.amount.toFixed(2),
      currency: request.currency ?? "USD",
    };
  },

  async captureOrder(paypalOrderId: string, request: PayPalPaymentRequest): Promise<PayPalPaymentResult> {
    const config = this.getConfiguration();
    const captureSuffix = Math.random().toString(36).slice(2, 10).toUpperCase();
    const captureId = `CAP-${captureSuffix}`;
    return {
      ok: true,
      provider: "paypal",
      paypalOrderId,
      captureId,
      transactionId: captureId,
      amount: request.amount,
      currency: request.currency ?? "USD",
      status: "CAPTURED",
      processedAt: new Date().toISOString(),
      environment: config.environment,
    };
  },

  async processPayment(request: PayPalPaymentRequest): Promise<PayPalPaymentResult> {
    const order = await this.createOrder(request);
    return this.captureOrder(order.id, request);
  },
};
