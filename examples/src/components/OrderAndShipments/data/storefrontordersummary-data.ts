import { responsiveMetrics, type StorefrontOrderSummaryProps, type StorefrontOrderSummaryLabels } from "@simplishelf/opscards";

export const sampleStorefrontOrderSummaryLabels: StorefrontOrderSummaryLabels = {
  eyebrow: "Your order",
  title: "Order summary",
  products: "Products",
  discounts: "Discounts",
  packaging: "Packaging",
  shipping: "Shipping",
  insurance: "Insurance",
  salesTax: "Sales tax",
  total: "Order total",
};

export const sampleStorefrontOrderSummaryValues = {
  labels: sampleStorefrontOrderSummaryLabels,
  icons: {
    products: "items",
    discounts: "sell",
    packaging: "inventory",
    shipping: "shipping",
    insurance: "warranty",
    salesTax: "financials",
    total: "wallet",
  },
  products: "$378.00",
  discounts: "−$20.00",
  packaging: "$4.50",
  shipping: "$15.00",
  insurance: "$0.00",
  salesTax: "$30.24",
  total: "$407.74",
};

export const storefrontOrderSummaryProps: StorefrontOrderSummaryProps = {
  ...sampleStorefrontOrderSummaryValues,
  metrics: responsiveMetrics(false, false, 520),
  testId: "storefront-order-summary-example",
};
