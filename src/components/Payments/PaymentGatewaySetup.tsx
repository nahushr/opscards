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
export interface PaymentGatewayButtonsProps {
  configuration: ExpressCheckoutConfiguration;
  onPay?: (provider: ExpressPaymentProvider, configuration: ExpressCheckoutConfiguration) => void | Promise<void>;
  showGooglePay?: boolean; showPaypal?: boolean; showRazorpay?: boolean; requireSecrets?: boolean;
}
/** Calls the host-provided payment handler with the current configuration. */
export function PaymentGatewayButtons({ configuration, onPay, showGooglePay = true, showPaypal = true, showRazorpay = true, requireSecrets = false }: PaymentGatewayButtonsProps): JSX.Element {
  return <PaymentWalletGroup>
    {showGooglePay && <GooglePayButton disabled={!onPay || getGooglePayConfigurationErrors(configuration.googlePay).length > 0} onClick={() => void onPay?.("googlepay", configuration)} />}
    {showPaypal && <PayPalButton disabled={!onPay || getPayPalConfigurationErrors(configuration.paypal, requireSecrets).length > 0} onClick={() => void onPay?.("paypal", configuration)} />}
    {showRazorpay && <RazorpayButton disabled={!onPay || getRazorpayConfigurationErrors(configuration.razorpay, requireSecrets).length > 0} onClick={() => void onPay?.("razorpay", configuration)} />}
  </PaymentWalletGroup>;
}
