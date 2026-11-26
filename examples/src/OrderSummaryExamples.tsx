import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  HorizontalOrderSummaryCard,
  VerticalOrderSummaryCard,
  CurrencyNumberInput,
  PolyFormActionButton,
  type OrderSummaryCardProps,
} from "@simplishelf/opscards";
import "./order-summary-examples.css";

const money = (amount: number): string => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
const labels = {
  costBreakdownHeading: "Cost breakdown",
  productCountSingular: "product",
  productCountPlural: "products",
  savingsPrefix: "You saved ",
};

function OrderSummaryExamples() {
  const [serviceFee, setServiceFee] = useState(0);
  const [shippingCalculated, setShippingCalculated] = useState(false);
  const fulfilment = shippingCalculated ? 17 : 0;
  const summary: OrderSummaryCardProps = {
    labels,
    itemCount: 3,
    currency: "USD",
    lines: [
      { id: "products", label: "🛍️ Products", detail: "Before discounts", value: "$87,168.77" },
      { id: "discount", label: "🏷️ Product discounts", value: "−$85,396.72", tone: "discount" },
      { id: "packaging", label: "📦 Packaging", value: shippingCalculated ? "$5.00" : "Pending", pending: !shippingCalculated, dividerBefore: true },
      { id: "shipping", label: "🚚 Shipping", value: shippingCalculated ? "$12.00" : "Pending", pending: !shippingCalculated },
      {
        id: "service-fee",
        label: "🧾 Service fee",
        value: <CurrencyNumberInput compact variant="outlined" currency="USD" value={serviceFee || ""} placeholder="0.00" inputProps={{ "aria-label": "Service fee" }} onChange={(event) => setServiceFee(Math.max(0, Number(event.target.value) || 0))} />,
        after: "Packaging and shipping are calculated after delivery details.",
      },
      { id: "subtotal", label: "Subtotal before tax", value: money(1772.05 + serviceFee + fulfilment), tone: "accent", dividerBefore: true },
      { id: "tax", label: "🧾 Tax", value: "$81.78" },
    ],
    totalLabel: "💳 Grand total",
    total: money(1853.83 + serviceFee + fulfilment),
    totalDetail: shippingCalculated ? "Includes $81.78 tax, packaging and shipping." : "Includes $81.78 tax. Packaging and shipping are not included yet.",
    savings: "$85,396.72",
    action: <PolyFormActionButton appearance="teal" fullWidth onClick={() => setShippingCalculated(true)}>{shippingCalculated ? "Recalculate shipping" : "Calculate shipping"}<span aria-hidden="true">&nbsp; →</span></PolyFormActionButton>,
    actionDetail: "Add delivery details to finalize your total.",
  };

  return (
    <main className="summary-examples">
      <HorizontalOrderSummaryCard {...summary} data-test-id="summary-horizontal-example" />
      <div className="summary-examples__vertical"><VerticalOrderSummaryCard {...summary} data-test-id="summary-vertical-example" /></div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<OrderSummaryExamples />);
