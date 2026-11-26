import {
  getPayPalConfigurationErrors,
  type PayPalConfiguration,
} from "../../../../../src/thirdPartyIntegrations/payPalService";

export async function testPayPalSandboxCredentials(configuration: PayPalConfiguration): Promise<string> {
  const errors = getPayPalConfigurationErrors(configuration);
  if (errors.length > 0) throw new Error(errors.join(" "));
  if (configuration.environment !== "sandbox") {
    throw new Error("The local QA connection check only uses the PayPal sandbox.");
  }

  const response = await fetch("/__qa/payment-gateway-test/paypal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      clientId: configuration.clientId,
      clientSecret: configuration.clientSecret,
      apiBaseUrl: configuration.apiBaseUrl,
      environment: configuration.environment,
    }),
  });
  const result = await response.json() as { message?: string };
  if (!response.ok) throw new Error(result.message ?? "PayPal sandbox rejected the QA credentials.");
  return result.message ?? "PayPal sandbox credentials accepted.";
}
