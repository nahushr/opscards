import { createElement } from "react";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import type { OrderSummaryCardProps, OrderSummaryCardLabels } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const sampleOrderSummaryLabels: OrderSummaryCardLabels = {
  costBreakdownHeading: "Cost breakdown",
  productCountSingular: "product",
  productCountPlural: "products",
  savingsPrefix: "You saved ",
};

export const sampleOrderLines = [
  { id: "subtotal", label: "Products", icon: "items", value: "$378.00" },
  { id: "discount", label: "Discounts", icon: "sell", value: "−$20.00", tone: "discount" as const },
  { id: "packaging", label: "Packaging", icon: "package", value: "$4.50" },
  { id: "shipping", label: "Shipping", icon: "shipping", value: "$15.00" },
  { id: "insurance", label: "Insurance", icon: "warranty", value: "$0.00" },
  { id: "tax", label: "Sales tax", icon: "financials", value: "$30.24" },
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
  totalLabel: "Order total",
  totalIcon: "financials",
  total: "$388.24",
  totalDetail: "Includes $81.78 tax. Packaging and shipping are not included yet.",
  savings: "$20.00",
  testId: "order-summary-card-example",
  actionButton: {
    label: "Calculate shipping",
    icon: createElement(LocalShippingOutlinedIcon),
    onClick: () => logToShowcaseConsole("[OrderSummaryCard] calculate shipping"),
    testId: "order-summary-calculate-shipping",
  },
  actionDetail: "Add delivery details to finalize your total.",
};
