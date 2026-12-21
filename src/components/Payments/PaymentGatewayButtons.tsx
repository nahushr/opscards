import { useEffect, useRef, useState } from "react";
import {
  GooglePayButton,
  PayPalButton,
  RazorpayButton,
  PaymentWalletGroup,
} from "@simplishelf/polyform";
import {
  getGooglePayConfigurationErrors,
  getPayPalConfigurationErrors,
  getRazorpayConfigurationErrors,
} from "../../thirdPartyIntegrations";
import type {
  ExpressCheckoutConfiguration,
  ExpressPaymentProvider,
} from "./utils/paymentGatewayConfiguration";

export interface PayPalCaptureDetails {
  orderId: string;
  captureId: string;
  status: string;
  payerEmail?: string;
  createTime?: string;
}

export interface PaymentGatewayButtonsProps {
  configuration: ExpressCheckoutConfiguration;
  amount?: number;
  currency?: string;
  onPay?: (provider: ExpressPaymentProvider, configuration: ExpressCheckoutConfiguration) => void | Promise<void>;
  onPayPalSuccess?: (details: PayPalCaptureDetails) => void | Promise<void>;
  onPayPalError?: (message: string) => void;
  showGooglePay?: boolean; showPaypal?: boolean; showRazorpay?: boolean; requireSecrets?: boolean;
}

interface PayPalSdkButtonsWindow {
  paypal?: {
    FUNDING?: { PAYPAL?: string };
    Buttons?: (options: Record<string, unknown>) => {
      render: (container: HTMLElement) => Promise<void>;
      close?: () => Promise<void> | void;
    };
  };
}

/** Calls the host-provided payment handler with the current configuration. */
export function PaymentGatewayButtons({
  configuration,
  amount,
  currency = "USD",
  onPay,
  onPayPalSuccess,
  onPayPalError,
  showGooglePay = true,
  showPaypal = true,
  showRazorpay = true,
  requireSecrets = false,
}: PaymentGatewayButtonsProps): JSX.Element {
  const paypalContainerRef = useRef<HTMLDivElement | null>(null);
  const [paypalSdkReady, setPaypalSdkReady] = useState(false);
  const onPayPalSuccessRef = useRef(onPayPalSuccess);
  onPayPalSuccessRef.current = onPayPalSuccess;
  const onPayPalErrorRef = useRef(onPayPalError);
  onPayPalErrorRef.current = onPayPalError;

  const paypalClientId = configuration.paypal?.clientId?.trim();
  const canRenderLivePayPal = Boolean(showPaypal && paypalClientId && onPay && amount != null && amount > 0 && onPayPalSuccess);

  useEffect(() => {
    if (!canRenderLivePayPal || !paypalClientId || !amount || amount <= 0) {
      setPaypalSdkReady(false);
      return;
    }

    let cancelled = false;
    let buttonsInstance: { render: (el: HTMLElement) => Promise<void>; close?: () => Promise<void> | void } | null = null;

    const mountButtons = async () => {
      try {
        const win = window as unknown as PayPalSdkButtonsWindow;
        if (!win.paypal?.Buttons) {
          const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(paypalClientId)}&currency=${encodeURIComponent(currency)}&intent=capture&components=buttons`;
          await new Promise<void>((resolve, reject) => {
            const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
            if (existing && (window as unknown as PayPalSdkButtonsWindow).paypal?.Buttons) {
              resolve();
              return;
            }
            const script = existing ?? document.createElement("script");
            if (!existing) {
              script.src = src;
              script.async = true;
              document.head.appendChild(script);
            }
            script.addEventListener("load", () => resolve(), { once: true });
            script.addEventListener("error", () => reject(new Error("Failed to load PayPal SDK.")), { once: true });
          });
        }

        if (cancelled) return;
        const paypal = (window as unknown as PayPalSdkButtonsWindow).paypal;
        const container = paypalContainerRef.current;
        if (!paypal?.Buttons || !container) return;

        container.innerHTML = "";
        buttonsInstance = paypal.Buttons({
          ...(paypal.FUNDING?.PAYPAL ? { fundingSource: paypal.FUNDING.PAYPAL } : {}),
          style: {
            layout: "horizontal",
            color: "gold",
            shape: "rect",
            height: 40,
            label: "paypal",
            tagline: false,
          },
          createOrder: (_data: unknown, actions: { order: { create: (payload: unknown) => Promise<string> } }) =>
            actions.order.create({
              purchase_units: [
                {
                  amount: {
                    currency_code: currency,
                    value: amount.toFixed(2),
                  },
                },
              ],
            }),
          onApprove: async (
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
          ) => {
            const details = await actions.order.capture();
            const capture = details.purchase_units?.[0]?.payments?.captures?.[0];
            await onPayPalSuccessRef.current?.({
              orderId: data.orderID ?? details.id ?? `PAYPAL-${Date.now()}`,
              captureId: capture?.id ?? details.id ?? `CAP-${Date.now()}`,
              status: capture?.status ?? details.status ?? "COMPLETED",
              payerEmail: details.payer?.email_address,
              createTime: capture?.create_time ?? details.create_time,
            });
          },
          onError: (err: unknown) => {
            const message = err instanceof Error ? err.message : "PayPal payment failed.";
            onPayPalErrorRef.current?.(message);
          },
        });

        await buttonsInstance.render(container);
        if (!cancelled) setPaypalSdkReady(true);
      } catch {
        if (!cancelled) setPaypalSdkReady(false);
      }
    };

    void mountButtons();

    return () => {
      cancelled = true;
      void buttonsInstance?.close?.();
    };
  }, [canRenderLivePayPal, paypalClientId, amount, currency]);

  return <PaymentWalletGroup>
    {showGooglePay && (
      <GooglePayButton
        style={{ backgroundColor: "#111827", color: "#ffffff", border: "1px solid #111827" }}
        disabled={!onPay || (requireSecrets && getGooglePayConfigurationErrors(configuration.googlePay).length > 0)}
        onClick={() => void onPay?.("googlepay", configuration)}
      />
    )}
    {showPaypal && (
      <>
        {canRenderLivePayPal && (
          <div
            ref={paypalContainerRef}
            style={{
              display: paypalSdkReady ? "inline-flex" : "none",
              alignItems: "center",
              minWidth: 118,
              height: 40,
            }}
          />
        )}
        {(!canRenderLivePayPal || !paypalSdkReady) && (
          <PayPalButton
            style={{ backgroundColor: "#ffc439", color: "#003087", border: "1px solid #f5b925" }}
            disabled={!onPay || (requireSecrets && getPayPalConfigurationErrors(configuration.paypal, true).length > 0)}
            onClick={() => void onPay?.("paypal", configuration)}
          />
        )}
      </>
    )}
    {showRazorpay && (
      <RazorpayButton
        style={{ backgroundColor: "#072654", color: "#ffffff", border: "1px solid #072654" }}
        disabled={!onPay || (requireSecrets && getRazorpayConfigurationErrors(configuration.razorpay, true).length > 0)}
        onClick={() => void onPay?.("razorpay", configuration)}
      />
    )}
  </PaymentWalletGroup>;
}
