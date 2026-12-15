import { createElement } from "react";
import { PolyFormActionButton, type OrderSummaryCardProps, type OrderSummaryCardLabels } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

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

export const orderSummaryCardProps: OrderSummaryCardProps = {
  card: true,
  title: "Purchase Order Summary",
  description: "PO-2026-8819 · SimpliShelf Distribution",
  itemCount: 3,
  lines: sampleOrderLines.map((line) =>
    line.id === "packaging" || line.id === "shipping"
      ? { ...line, value: "Pending", pending: true }
      : line,
  ),
  totalLabel: "💳 Order total",
  total: "$388.24",
  totalDetail: "Includes $81.78 tax. Packaging and shipping are not included yet.",
  savings: "$20.00",
  testId: "order-summary-card-example",
  action: createElement(PolyFormActionButton, {
    appearance: "teal",
    fullWidth: true,
    onClick: () => logToShowcaseConsole("[OrderSummaryCard] calculate shipping"),
    children: "Calculate shipping →",
  }),
  actionDetail: "Add delivery details to finalize your total.",
};
