export type RazorpayEnvironment = "test" | "live";

export interface RazorpayConfiguration {
  keyId: string;
  keySecret: string;
  merchantId: string;
  webhookSecret: string;
  environment: RazorpayEnvironment;
}

export function getRazorpayConfigurationErrors(
  configuration: RazorpayConfiguration,
  requireKeySecret = true,
): string[] {
  const errors: string[] = [];
  if (!configuration.keyId.trim()) errors.push("Razorpay key ID is required.");
  if (requireKeySecret && !configuration.keySecret.trim()) errors.push("Razorpay key secret is required for QA setup.");
  return errors;
}

/** Builds the server-side order request; amounts are sent in the provider's smallest currency unit. */
export function buildRazorpayOrderRequest(amount: number, currency: string, receipt?: string): {
  amount: number;
  currency: string;
  receipt?: string;
} {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Razorpay requires a positive payment amount.");
  }

  return {
    amount: Math.round(amount * 100),
    currency: currency.trim().toUpperCase(),
    ...(receipt?.trim() ? { receipt: receipt.trim() } : {}),
  };
}

/** The key secret must stay server-side for order creation and signature verification. */
export function getRazorpayBrowserConfiguration(configuration: RazorpayConfiguration): { key: string } {
  return { key: configuration.keyId.trim() };
}
