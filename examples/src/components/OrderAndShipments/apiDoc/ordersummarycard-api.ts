import type { ComponentDoc } from "../../../types";

export const orderSummaryCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "order-summary-card",
  name: "OrderSummaryCard",
  description: "Financial summary layout for item lines, discounts, estimated tax, carrier rates, and final balance. Its own card surface is optional.",
  tags: ["Checkout", "Totals", "Orders"],
  props: [
    { name: "labels", type: "Partial<OrderSummaryCardLabels>", required: false, description: "Optional overrides for cost breakdown heading, count nouns, and savings prefix." },
    { name: "lines", type: "OrderSummaryLine[]", required: true, description: "Array of financial line items (label, value, tone, pending)." },
    { name: "total", type: "ReactNode", required: true, description: "Formatted grand total amount." },
    { name: "title / description / totalLabel", type: "ReactNode", required: false, description: "Optional heading, description, and total label supplied by the host." },
    { name: "icon", type: "ReactNode", required: false, description: "Optional replacement for the default summary header icon." },
    { name: "itemCount / currency / savings", type: "number / string / ReactNode", required: false, description: "Item count badge, currency label, and savings callout." },
    { name: "action / actionDetail", type: "ReactNode", required: false, description: "Host-owned CTA rendered below the total." },
    { name: "card", type: "boolean", required: false, default: "true", description: "Adds the OrderSummaryCard border, background, padding, and elevation when true. Set false when embedding the summary in another card." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "OrderSummaryCardProps",
    description: "Financial summary breakdown structure.",
    typescriptInterface: `export interface OrderSummaryCardProps {
  labels?: Partial<OrderSummaryCardLabels>;
  lines: OrderSummaryLine[];
  total: ReactNode;
  title?: ReactNode;
  icon?: ReactNode;
  itemCount?: number;
  currency?: string;
  savings?: ReactNode;
  action?: ReactNode;
  card?: boolean;
  testId?: string;
}`,
    fields: [
      { name: "lines[]", type: "OrderSummaryLine[]", required: true, description: "Breakdown line rows for subtotal, discounts, packaging, freight, and tax." },
      { name: "total", type: "ReactNode", required: true, description: "Formatted order total." },
    ],
  },
};
