import type { ExpressCheckoutConfiguration, ExpressPaymentProvider } from "@simplishelf/opscards";
import { testGooglePayAvailability } from "./googlePayQa";
import { testPayPalSandboxCredentials } from "./paypalQa";
import { testRazorpayTestCredentials } from "./razorpayQa";

export async function runGatewayQaCheck(
  provider: ExpressPaymentProvider,
  configuration: ExpressCheckoutConfiguration,
  amount = 343.15,
): Promise<string> {
  if (provider === "googlepay") return testGooglePayAvailability(configuration.googlePay, amount);
  if (provider === "paypal") return testPayPalSandboxCredentials(configuration.paypal);
  return testRazorpayTestCredentials(configuration.razorpay);
}
