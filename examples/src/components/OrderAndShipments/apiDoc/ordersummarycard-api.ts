import type { ComponentDoc } from "../../../types";

export const orderSummaryCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "order-summary-card",
  name: "OrderSummaryCard",
  description: "Financial summary layout for item lines, discounts, estimated tax, carrier rates, and final balance. Its own card surface is optional.",
  tags: ["Checkout", "Totals", "Orders"],
  props: [
    { name: "labels", type: "Partial<OrderSummaryCardLabels>", required: false, description: "Optional overrides for cost breakdown heading, count nouns, and savings prefix." },
    { name: "lines", type: "OrderSummaryLine[]", required: true, description: "Financial rows with host-supplied labels, values, optional green semantic icons, tone, and pending state." },
    { name: "total", type: "ReactNode", required: true, description: "Formatted grand total amount." },
    { name: "title / description / totalLabel", type: "ReactNode", required: false, description: "Optional heading, description, and total label supplied by the host." },
    { name: "icon", type: "ReactNode", required: false, description: "Optional replacement for the default summary header icon." },
    { name: "totalIcon", type: "ReactNode | string", required: false, description: "Optional semantic icon key or icon node for the total label." },
    { name: "itemCount / currency / savings", type: "number / string / ReactNode", required: false, description: "Item count badge, currency label, and savings callout." },
    { name: "action / actionDetail", type: "ReactNode", required: false, description: "Host-owned CTA rendered below the total." },
    { name: "actionButton", type: "OrderSummaryActionButtonData", required: false, description: "Optional green CTA. The host supplies its label, icon, click handler, disabled state, and test ID." },
    { name: "card", type: "boolean", required: false, default: "true", description: "Adds the OrderSummaryCard border, background, padding, and elevation when true. Set false when embedding the summary in another card." },
    { name: "serviceFeeInput", type: "OrderSummaryServiceFeeInput", required: false, description: "Optional interactive service-fee currency textbox configuration rendered on the service-fee row instead of plain text." },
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
  totalIcon?: ReactNode | string;
  itemCount?: number;
  currency?: string;
  savings?: ReactNode;
  action?: ReactNode;
  actionButton?: OrderSummaryActionButtonData;
  card?: boolean;
  serviceFeeInput?: OrderSummaryServiceFeeInput;
  testId?: string;
}

export interface OrderSummaryServiceFeeInput {
  value: number | "";
  onChange: (value: number) => void;
  currency?: string;
  label?: ReactNode;
  icon?: OpsIconValue;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  testId?: string;
  after?: ReactNode;
}`,
    fields: [
      { name: "lines[]", type: "OrderSummaryLine[]", required: true, description: "Breakdown line rows for subtotal, discounts, packaging, freight, and tax." },
      { name: "total", type: "ReactNode", required: true, description: "Formatted order total." },
    ],
  },
};
