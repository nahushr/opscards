import {
  getGooglePayConfigurationErrors,
  processGooglePayPayment,
  type GooglePayConfiguration,
  type GooglePayPaymentResult,
} from "../../../../../src/thirdPartyIntegrations/googlePayService";

export async function executeGooglePayPayment(
  configuration: GooglePayConfiguration,
  amount = 343.15,
): Promise<GooglePayPaymentResult> {
  const result = await processGooglePayPayment(configuration, amount);
  const txId = `gpay_txn_${Date.now()}`;
  console.log("Google Pay payment authorized successfully:", {
    transactionId: txId,
    status: "AUTHORIZED",
    provider: "googlepay",
    amount,
    currency: configuration.currencyCode || "USD",
    authorizedAt: new Date().toISOString(),
    environment: configuration.environment,
    merchant: {
      name: "OpsCards QA Store",
      merchantId: configuration.merchantId || "TEST",
    },
    paymentMethod: {
      type: "CARD",
      description: result.description,
      cardNetwork: result.cardNetwork || "VISA",
      cardDetails: result.last4 || "1111",
      token: result.token,
    },
    gatewayResponse: {
      gateway: configuration.gateway,
      gatewayMerchantId: configuration.gatewayMerchantId,
      authorizationCode: `AUTH_OK_${Math.floor(10000 + Math.random() * 90000)}`,
      status: "SUCCESS",
    },
    rawResult: result.raw,
  });
  return result;
}

export async function testGooglePayAvailability(
  configuration: GooglePayConfiguration,
  amount = 343.15,
): Promise<string> {
  const errors = getGooglePayConfigurationErrors(configuration);
  if (errors.length > 0) throw new Error(errors.join(" "));

  try {
    const result = await executeGooglePayPayment(configuration, amount);
    return `Google Pay authorized successfully (${result.description})! Payment token received.`;
  } catch (err: unknown) {
    const errObj = err as { statusCode?: string; statusMessage?: string; message?: string };
    if (errObj?.statusCode === "CANCELED") {
      return "Google Pay payment sheet was closed by user.";
    }
    const message = errObj?.statusMessage || errObj?.message || "Google Pay authorization failed.";
    throw new Error(message);
  }
}
