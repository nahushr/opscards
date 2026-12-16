import { useEffect, useRef, useState, type CSSProperties } from "react";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import { GooglePayButton, PayPalButton, RazorpayButton, PaymentWalletGroup } from "@simplishelf/polyform";
import { getGooglePayConfigurationErrors, getPayPalConfigurationErrors, getRazorpayConfigurationErrors, type GooglePayConfiguration, type PayPalConfiguration, type RazorpayConfiguration } from "../../thirdPartyIntegrations";
import styles from "../../styles/payments.module.scss";

export type ExpressPaymentProvider = "googlepay" | "paypal" | "razorpay";
export interface ExpressCheckoutConfiguration { googlePay: GooglePayConfiguration; paypal: PayPalConfiguration; razorpay: RazorpayConfiguration; }
export interface PaymentGatewayOptions {
  googlePay?: Partial<GooglePayConfiguration>; paypal?: Partial<PayPalConfiguration>; razorpay?: Partial<RazorpayConfiguration>;
  showGooglePay?: boolean; showPaypal?: boolean; showRazorpay?: boolean;
}
export function usePaymentGatewayConfiguration(options?: PaymentGatewayOptions): [ExpressCheckoutConfiguration, (value: ExpressCheckoutConfiguration) => void] {
  const [configuration, setConfiguration] = useState<ExpressCheckoutConfiguration>(() => ({
    googlePay: { merchantId: "", gateway: "", gatewayMerchantId: "", environment: "TEST", countryCode: "US", currencyCode: "USD", ...options?.googlePay },
    paypal: { clientId: "", clientSecret: "", webhookId: "", environment: "sandbox", apiBaseUrl: "", ...options?.paypal },
    razorpay: { keyId: "", keySecret: "", merchantId: "", webhookSecret: "", environment: "test", ...options?.razorpay },
  }));
  const provided = JSON.stringify({ googlePay: options?.googlePay, paypal: options?.paypal, razorpay: options?.razorpay });
  const previous = useRef(provided);
  useEffect(() => {
    if (previous.current === provided) return;
    previous.current = provided;
    const next = JSON.parse(provided) as PaymentGatewayOptions;
    setConfiguration(current => ({ googlePay: { ...current.googlePay, ...next.googlePay }, paypal: { ...current.paypal, ...next.paypal }, razorpay: { ...current.razorpay, ...next.razorpay } }));
  }, [provided]);
  return [configuration, setConfiguration];
}
export interface PaymentGatewaySetupProps { configuration: ExpressCheckoutConfiguration; onChange: (value: ExpressCheckoutConfiguration) => void; showGooglePay?: boolean; showPaypal?: boolean; showRazorpay?: boolean; className?: string; style?: CSSProperties; testId?: string; }
/** Controlled gateway settings shared by checkout and purchase order approval. */
export function PaymentGatewaySetup({ configuration, onChange, showGooglePay = true, showPaypal = true, showRazorpay = true, className, style, testId = "payment-gateway-setup" }: PaymentGatewaySetupProps): JSX.Element {
  const { googlePay: google, paypal: paypalCredentials, razorpay: razorpayCredentials } = configuration;
  const setGoogle = (googlePay: GooglePayConfiguration) => onChange({ ...configuration, googlePay });
  const setPaypalCredentials = (paypal: PayPalConfiguration) => onChange({ ...configuration, paypal });
  const setRazorpayCredentials = (razorpay: RazorpayConfiguration) => onChange({ ...configuration, razorpay });
  const googlePayErrors = getGooglePayConfigurationErrors(google);
  const paypalErrors = getPayPalConfigurationErrors(paypalCredentials, true);
  const razorpayErrors = getRazorpayConfigurationErrors(razorpayCredentials, true);
  return (
        <section className={`${styles.card} ${styles.gatewaySetupCard} ${className ?? ""}`.trim()} style={style} data-testid={testId} data-test-id={testId}>
          <header className={styles.cardHeader}>
            <h3 className={styles.cardTitle}><AccountBalanceWalletOutlinedIcon /> Gateway setup · QA</h3>
            <p className={styles.cardSubtitle}>
              Configure Google Pay, PayPal and Razorpay for this checkout. Secrets stay masked in the form.
            </p>
          </header>
          <div className={styles.expressConfiguration}>

          {showGooglePay && (
            <fieldset>
              <legend>Google Pay</legend>
              <label>
                Environment
                <select
                  value={google.environment}
                  onChange={(event) => setGoogle({ ...google, environment: event.target.value as GooglePayConfiguration["environment"] })}
                >
                  <option value="TEST">Test</option>
                  <option value="PRODUCTION">Production</option>
                </select>
              </label>
              <label>
                Merchant ID
                <input value={google.merchantId} onChange={(event) => setGoogle({ ...google, merchantId: event.target.value })} autoComplete="off" />
              </label>
              <label>
                Gateway
                <input value={google.gateway} onChange={(event) => setGoogle({ ...google, gateway: event.target.value })} autoComplete="off" />
              </label>
              <label>
                Gateway merchant ID
                <input value={google.gatewayMerchantId} onChange={(event) => setGoogle({ ...google, gatewayMerchantId: event.target.value })} autoComplete="off" />
              </label>
              <label>
                Country code
                <input value={google.countryCode} onChange={(event) => setGoogle({ ...google, countryCode: event.target.value.toUpperCase() })} autoComplete="country" maxLength={2} />
              </label>
              <label>
                Currency code
                <input value={google.currencyCode} onChange={(event) => setGoogle({ ...google, currencyCode: event.target.value.toUpperCase() })} autoComplete="off" maxLength={3} />
              </label>
              {googlePayErrors.length > 0 && <small className={styles.expressConfigHint}>{googlePayErrors.join(" ")}</small>}
            </fieldset>
          )}

          {showPaypal && (
            <fieldset>
              <legend>PayPal</legend>
              <label>
                Environment
                <select
                  value={paypalCredentials.environment}
                  onChange={(event) => setPaypalCredentials({ ...paypalCredentials, environment: event.target.value as PayPalConfiguration["environment"] })}
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="live">Live</option>
                </select>
              </label>
              <label>
                Client ID
                <input value={paypalCredentials.clientId} onChange={(event) => setPaypalCredentials({ ...paypalCredentials, clientId: event.target.value })} autoComplete="off" />
              </label>
              <label>
                Client secret
                <input type="password" value={paypalCredentials.clientSecret} onChange={(event) => setPaypalCredentials({ ...paypalCredentials, clientSecret: event.target.value })} autoComplete="new-password" />
              </label>
              <label>
                Webhook ID (optional)
                <input value={paypalCredentials.webhookId} onChange={(event) => setPaypalCredentials({ ...paypalCredentials, webhookId: event.target.value })} autoComplete="off" />
              </label>
              <label>
                API base URL
                <input type="url" value={paypalCredentials.apiBaseUrl} onChange={(event) => setPaypalCredentials({ ...paypalCredentials, apiBaseUrl: event.target.value })} placeholder="Uses the selected environment by default" autoComplete="off" />
              </label>
              {paypalErrors.length > 0 && <small className={styles.expressConfigHint}>{paypalErrors.join(" ")}</small>}
            </fieldset>
          )}

          {showRazorpay && (
            <fieldset>
              <legend>Razorpay</legend>
              <label>
                Environment
                <select
                  value={razorpayCredentials.environment}
                  onChange={(event) => setRazorpayCredentials({ ...razorpayCredentials, environment: event.target.value as RazorpayConfiguration["environment"] })}
                >
                  <option value="test">Test</option>
                  <option value="live">Live</option>
                </select>
              </label>
              <label>
                Key ID
                <input value={razorpayCredentials.keyId} onChange={(event) => setRazorpayCredentials({ ...razorpayCredentials, keyId: event.target.value })} autoComplete="off" />
              </label>
              <label>
                Key secret
                <input type="password" value={razorpayCredentials.keySecret} onChange={(event) => setRazorpayCredentials({ ...razorpayCredentials, keySecret: event.target.value })} autoComplete="new-password" />
              </label>
              <label>
                Merchant ID
                <input value={razorpayCredentials.merchantId} onChange={(event) => setRazorpayCredentials({ ...razorpayCredentials, merchantId: event.target.value })} autoComplete="off" />
              </label>
              <label>
                Webhook secret (optional)
                <input type="password" value={razorpayCredentials.webhookSecret} onChange={(event) => setRazorpayCredentials({ ...razorpayCredentials, webhookSecret: event.target.value })} autoComplete="new-password" />
              </label>
              {razorpayErrors.length > 0 && <small className={styles.expressConfigHint}>{razorpayErrors.join(" ")}</small>}
            </fieldset>
          )}
          </div>
        </section>
  );
}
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
