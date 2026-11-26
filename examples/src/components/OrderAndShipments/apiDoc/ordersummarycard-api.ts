import type { ComponentDoc } from "../../../types";

export const orderSummaryCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "order-summary-card",
  name: "OrderSummaryCard",
  description: "Financial summary card computing item lines, discounts, estimated tax, carrier rates, and final balance.",
  tags: ["Checkout", "Totals", "Orders"],
  props: [
    { name: "labels", type: "OrderSummaryCardLabels", required: true, description: "Caller-owned labels for cost breakdown heading, count nouns, and savings prefix." },
    { name: "lines", type: "OrderSummaryLine[]", required: true, description: "Array of financial line items (label, value, tone, pending)." },
    { name: "total", type: "ReactNode", required: true, description: "Formatted grand total amount." },
    { name: "title / description / totalLabel", type: "ReactNode", required: false, description: "Optional heading, description, and total label supplied by the host." },
    { name: "itemCount / currency / savings", type: "number / string / ReactNode", required: false, description: "Item count badge, currency label, and savings callout." },
    { name: "action / actionDetail", type: "ReactNode", required: false, description: "Host-owned CTA rendered below the total." },
  ],
  dataSchema: {
    name: "OrderSummaryCardProps",
    description: "Financial summary breakdown structure.",
    typescriptInterface: `export interface OrderSummaryCardProps {
  labels: OrderSummaryCardLabels;
  lines: OrderSummaryLine[];
  total: ReactNode;
  title?: ReactNode;
  itemCount?: number;
  currency?: string;
  savings?: ReactNode;
  action?: ReactNode;
}`,
    fields: [
      { name: "lines[]", type: "OrderSummaryLine[]", required: true, description: "Breakdown line rows for subtotal, discounts, packaging, freight, and tax." },
      { name: "total", type: "ReactNode", required: true, description: "Formatted order total." },
    ],
  },
};
