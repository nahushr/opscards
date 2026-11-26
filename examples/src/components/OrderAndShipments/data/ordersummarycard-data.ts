import type { OrderSummaryCardLabels } from "@simplishelf/opscards";

export const sampleOrderSummaryLabels: OrderSummaryCardLabels = {
  costBreakdownHeading: "Cost breakdown",
  productCountSingular: "product",
  productCountPlural: "products",
  savingsPrefix: "You saved ",
};

export const sampleOrderLines = [
  { id: "subtotal", label: "🛍️ Products", value: "$378.00" },
  { id: "discount", label: "🏷️ Discounts", value: "−$20.00", tone: "discount" as const },
  { id: "packaging", label: "📦 Packaging", value: "$4.50" },
  { id: "shipping", label: "🚚 Shipping", value: "$15.00" },
  { id: "insurance", label: "🛡️ Insurance", value: "$0.00" },
  { id: "tax", label: "🧾 Sales tax", value: "$30.24" },
];
