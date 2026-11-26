export type PayPalEnvironment = "sandbox" | "live";

export interface PayPalConfiguration {
  clientId: string;
  clientSecret: string;
  webhookId: string;
  environment: PayPalEnvironment;
  apiBaseUrl: string;
}

export const PAYPAL_SANDBOX_API_URL = "https://api-m.sandbox.paypal.com";
export const PAYPAL_LIVE_API_URL = "https://api-m.paypal.com";

export function getPayPalApiBaseUrl(configuration: PayPalConfiguration): string {
  const configuredUrl = configuration.apiBaseUrl.trim();
  const baseUrl = configuredUrl || (configuration.environment === "live" ? PAYPAL_LIVE_API_URL : PAYPAL_SANDBOX_API_URL);
  return baseUrl.replace(/\/+$/, "");
}

export function getPayPalConfigurationErrors(
  configuration: PayPalConfiguration,
  requireClientSecret = true,
): string[] {
  const errors: string[] = [];
  if (!configuration.clientId.trim()) errors.push("PayPal client ID is required.");
  if (requireClientSecret && !configuration.clientSecret.trim()) errors.push("PayPal client secret is required for QA setup.");

  const baseUrl = getPayPalApiBaseUrl(configuration);
  try {
    const parsedUrl = new URL(baseUrl);
    if (parsedUrl.protocol !== "https:") errors.push("PayPal API URL must use HTTPS.");
  } catch {
    errors.push("Enter a valid PayPal API base URL.");
  }
  return errors;
}

/** Client secrets belong in the host API. This returns only the browser SDK configuration. */
export function getPayPalBrowserConfiguration(configuration: PayPalConfiguration, currency = "USD"): {
  clientId: string;
  currency: string;
  intent: "capture";
} {
  return {
    clientId: configuration.clientId.trim(),
    currency,
    intent: "capture",
  };
}
