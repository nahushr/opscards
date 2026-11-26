import type { ComponentDoc } from "../../../types";

export const paymentGatewaySetupApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "payment-gateway-setup",
  name: "PaymentGatewaySetup",
  description: "Controlled Google Pay, PayPal, and Razorpay third-party integration credentials and sandbox configuration panel backed by `src/thirdPartyIntegrations` services.",
  tags: ["Payments", "Gateway", "Google Pay", "PayPal", "Razorpay", "Configuration"],
  props: [
    { name: "configuration", type: "ExpressCheckoutConfiguration", required: true, description: "Controlled gateway settings for Google Pay, PayPal, and Razorpay." },
    { name: "onChange", type: "(configuration: ExpressCheckoutConfiguration) => void", required: true, description: "Called whenever any gateway toggle or credential changes." },
  ],
  dataSchema: {
    name: "PaymentGatewaySetupProps",
    description: "Gateway credentials & environment toggles mapped to thirdPartyIntegrations.",
    typescriptInterface: `export interface PaymentGatewaySetupProps {
  configuration: ExpressCheckoutConfiguration;
  onChange: (configuration: ExpressCheckoutConfiguration) => void;
}`,
    fields: [
      { name: "configuration", type: "ExpressCheckoutConfiguration", required: true, description: "Per-gateway sandbox/production configuration." },
    ],
  },
};
