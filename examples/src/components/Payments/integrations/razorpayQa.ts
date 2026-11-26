import {
  getRazorpayConfigurationErrors,
  type RazorpayConfiguration,
} from "../../../../../src/thirdPartyIntegrations/razorPayService";

export async function testRazorpayTestCredentials(configuration: RazorpayConfiguration): Promise<string> {
  const errors = getRazorpayConfigurationErrors(configuration);
  if (errors.length > 0) throw new Error(errors.join(" "));
  if (configuration.environment !== "test") {
    throw new Error("The local QA connection check only uses Razorpay test keys.");
  }

  const response = await fetch("/__qa/payment-gateway-test/razorpay", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({
      keyId: configuration.keyId,
      keySecret: configuration.keySecret,
      environment: configuration.environment,
    }),
  });
  const result = await response.json() as { message?: string };
  if (!response.ok) throw new Error(result.message ?? "Razorpay rejected the QA credentials.");
  return result.message ?? "Razorpay test credentials accepted.";
}
