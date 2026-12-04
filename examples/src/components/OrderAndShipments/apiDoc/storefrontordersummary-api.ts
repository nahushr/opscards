import type { ComponentDoc } from "../../../types";

export const storefrontOrderSummaryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-order-summary",
  name: "StorefrontOrderSummary",
  description: "Storefront checkout order summary displaying lines, promo discounts, subtotal, taxes, shipping, and checkout CTA with built-in default labels.",
  tags: ["Checkout", "Summary", "Storefront"],
  props: [
    { name: "labels", type: "Partial<StorefrontOrderSummaryLabels>", required: false, description: "Optional overrides for summary, row, eyebrow, and total labels." },
    { name: "icons", type: "StorefrontOrderSummaryIcons", required: false, description: "Optional semantic icon keys or React nodes for each summary line and the total." },
    { name: "metrics", type: "Metrics", required: false, description: "Responsive layout metrics from responsiveMetrics()." },
    { name: "products / discounts / packaging / shipping / insurance / salesTax / total", type: "ReactNode", required: true, description: "Formatted monetary breakdown amounts." },
    { name: "footerContent / gatewayButtons", type: "ReactNode / PaymentGatewayButtonsProps", required: false, description: "Host-provided checkout CTA (include its action icon here) and optional express payment wallet buttons." },
    { name: "className / style / testId", type: "string / StyleProp<ViewStyle> / string", required: false, description: "Optional styling and root test ID." },
  ],
  dataSchema: {
    name: "StorefrontOrderSummaryProps",
    description: "Storefront checkout breakdown amounts and label contract.",
    typescriptInterface: `export interface StorefrontOrderSummaryProps {
  labels?: Partial<StorefrontOrderSummaryLabels>;
  icons?: StorefrontOrderSummaryIcons;
  metrics?: Metrics;
  products: ReactNode;
  discounts: ReactNode;
  packaging: ReactNode;
  shipping: ReactNode;
  insurance: ReactNode;
  salesTax: ReactNode;
  total: ReactNode;
  footerContent?: ReactNode;
  gatewayButtons?: PaymentGatewayButtonsProps;
  testId?: string;
}`,
    fields: [
      { name: "labels", type: "Partial<StorefrontOrderSummaryLabels>", required: false, description: "Line-item labels and header copy." },
      {
        name: "icons",
        type: "StorefrontOrderSummaryIcons",
        required: false,
        description: "Icon overrides keyed by summary line; strings resolve to semantic OpsCards icons and React nodes render directly.",
        children: [
          { name: "products", type: "OpsIconValue", required: false, description: "Products line icon." },
          { name: "discounts", type: "OpsIconValue", required: false, description: "Discounts line icon." },
          { name: "packaging", type: "OpsIconValue", required: false, description: "Packaging line icon." },
          { name: "shipping", type: "OpsIconValue", required: false, description: "Shipping line icon." },
          { name: "insurance", type: "OpsIconValue", required: false, description: "Insurance line icon." },
          { name: "salesTax", type: "OpsIconValue", required: false, description: "Sales tax line icon." },
          { name: "total", type: "OpsIconValue", required: false, description: "Order total icon." },
        ],
      },
      { name: "products / discounts / packaging / shipping / insurance / salesTax / total", type: "ReactNode", required: true, description: "Formatted values for each summary line and the total." },
      { name: "footerContent", type: "ReactNode", required: false, description: "Optional caller-rendered checkout action; include the action icon in this content." },
    ],
  },
};
