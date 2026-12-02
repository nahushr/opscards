import type { ComponentDoc } from "../../../types";

export const paymentGatewaySetupApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "payment-gateway-setup",
  name: "PaymentGatewaySetup",
  description: "Controlled Google Pay, PayPal, and Razorpay third-party integration credentials and sandbox configuration panel backed by `src/thirdPartyIntegrations` services.",
  tags: ["Payments", "Gateway", "Google Pay", "PayPal", "Razorpay", "Configuration"],
  props: [
    { name: "configuration", type: "ExpressCheckoutConfiguration", required: true, description: "Controlled gateway settings for Google Pay, PayPal, and Razorpay." },
    { name: "onChange", type: "(configuration: ExpressCheckoutConfiguration) => void", required: true, description: "Called whenever any gateway toggle or credential changes." },
    { name: "showGooglePay / showPaypal / showRazorpay", type: "boolean", required: false, default: "true", description: "Controls visibility of each gateway fieldset." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "PaymentGatewaySetupProps",
    description: "Gateway credentials & environment toggles mapped to thirdPartyIntegrations.",
    typescriptInterface: `export interface PaymentGatewaySetupProps {
  configuration: ExpressCheckoutConfiguration;
  onChange: (configuration: ExpressCheckoutConfiguration) => void;
  showGooglePay?: boolean;
  showPaypal?: boolean;
  showRazorpay?: boolean;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "configuration", type: "ExpressCheckoutConfiguration", required: true, description: "Per-gateway sandbox/production configuration." },
    ],
  },
};
