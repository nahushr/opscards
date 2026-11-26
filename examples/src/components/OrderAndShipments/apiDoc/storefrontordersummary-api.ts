import type { ComponentDoc } from "../../../types";

export const storefrontOrderSummaryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-order-summary",
  name: "StorefrontOrderSummary",
  description: "Storefront checkout order summary displaying lines, promo discounts, subtotal, taxes, shipping, and checkout CTA.",
  tags: ["Checkout", "Summary", "Storefront"],
  props: [
    { name: "labels", type: "StorefrontOrderSummaryLabels", required: true, description: "All visible summary, row, eyebrow, and total labels." },
    { name: "metrics", type: "Metrics", required: false, description: "Responsive layout metrics from responsiveMetrics()." },
    { name: "products / discounts / packaging / shipping / insurance / salesTax / total", type: "ReactNode", required: true, description: "Formatted monetary breakdown amounts." },
    { name: "footerContent / gatewayButtons", type: "ReactNode / PaymentGatewayButtonsProps", required: false, description: "Checkout CTA and optional express payment wallet buttons." },
  ],
  dataSchema: {
    name: "StorefrontOrderSummaryProps",
    description: "Storefront checkout breakdown amounts and label contract.",
    typescriptInterface: `export interface StorefrontOrderSummaryProps {
  labels: StorefrontOrderSummaryLabels;
  metrics?: Metrics;
  products: ReactNode;
  discounts: ReactNode;
  packaging: ReactNode;
  shipping: ReactNode;
  insurance: ReactNode;
  salesTax: ReactNode;
  total: ReactNode;
  footerContent?: ReactNode;
}`,
    fields: [
      { name: "labels", type: "StorefrontOrderSummaryLabels", required: true, description: "Line-item labels and header copy." },
      { name: "total", type: "ReactNode", required: true, description: "Final checkout total." },
    ],
  },
};
