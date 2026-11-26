import { useState } from "react";
import { OrderSummaryCard, PolyFormActionButton } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleOrderLines, sampleOrderSummaryLabels } from "../data/ordersummarycard-data";

export default function OrderSummaryCardExample(): JSX.Element {
  const [shippingCalculated, setShippingCalculated] = useState(false);
  const lines = sampleOrderLines.map((line) =>
    line.id === "packaging" || line.id === "shipping"
      ? { ...line, value: shippingCalculated ? line.value : "Pending", pending: !shippingCalculated }
      : line,
  );

  return (
    <div style={{ width: "100%" }}>
      <OrderSummaryCard
        labels={sampleOrderSummaryLabels}
        title="Purchase Order Summary"
        description="PO-2026-8819 · SimpliShelf Distribution"
        itemCount={3}
        lines={lines}
        totalLabel="💳 Order total"
        total={shippingCalculated ? "$407.74" : "$388.24"}
        totalDetail={
          shippingCalculated
            ? "Includes $81.78 tax, packaging and shipping."
            : "Includes $81.78 tax. Packaging and shipping are not included yet."
        }
        savings="$20.00"
        action={
          <PolyFormActionButton
            appearance="teal"
            fullWidth
            disabled={shippingCalculated}
            onClick={() => {
              setShippingCalculated(true);
              logToShowcaseConsole("[OrderSummaryCard] click: Calculate shipping -> total=$407.74");
            }}
          >
            {shippingCalculated ? "Shipping calculated" : "Calculate shipping"}
            <span aria-hidden="true">&nbsp; →</span>
          </PolyFormActionButton>
        }
        actionDetail={
          shippingCalculated
            ? "Packaging and shipping rates are included."
            : "Add delivery details to finalize your total."
        }
      />
    </div>
  );
}
