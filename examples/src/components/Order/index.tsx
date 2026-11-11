import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OrderSummaryCard,
  FulfillmentShipmentCard,
  StorefrontOrderSummary,
  StorefrontPressable,
  responsiveMetrics,
} from "@simplishelf/opscards";
import { sampleOrderLines, sampleShipmentPlan } from "./data";
import { paymentMethodComponents } from "./PaymentMethods";

export const orderComponents: ComponentDoc[] = [
  {
    id: "order-summary-card",
    name: "OrderSummaryCard",
    category: "Order",
    description: "Financial summary card computing item lines, discounts, estimated tax, carrier rates, and final balance.",
    tags: ["Checkout", "Totals", "Orders"],
    props: [
      { name: "lines", type: "OrderSummaryLine[]", required: true, description: "Array of financial line items (label, value, isDiscount, hint)." },
      { name: "total", type: "ReactNode", required: true, description: "Formatted grand total amount." },
      { name: "totalLabel", type: "ReactNode", required: false, default: "'Grand Total'", description: "Label for the final amount." },
      { name: "itemCount", type: "number", required: false, description: "Total quantity count displayed in header." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency symbol or code." },
      { name: "savings", type: "ReactNode", required: false, description: "Highlighted savings callout pill." },
    ],
    code: `import React from "react";
import { OrderSummaryCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const lines = [
  { id: "subtotal", label: "🛍️ Products", value: "$378.00" },
  { id: "discount", label: "🏷️ Discounts", value: "−$20.00", tone: "discount" },
  { id: "packaging", label: "📦 Packaging", value: "$4.50" },
  { id: "shipping", label: "🚚 Shipping", value: "$15.00" },
  { id: "insurance", label: "🛡️ Insurance", value: "$0.00" },
  { id: "tax", label: "🧾 Sales tax", value: "$30.24" },
];

export default function OrderSummaryCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <OrderSummaryCard
        title="Purchase Order Summary"
        description="PO-2026-8819 · SimpliShelf Distribution"
        lines={lines}
        totalLabel="💳 Order total"
        total="$407.74"
        savings="$20.00"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <OrderSummaryCard
          title="Purchase Order Summary"
          description="PO-2026-8819 · SimpliShelf Distribution"
          lines={sampleOrderLines}
          totalLabel="💳 Order total"
          total="$407.74"
          savings="$20.00"
        />
      </div>
    ),
  },
  {
    id: "fulfillment-shipment-card",
    name: "FulfillmentShipmentCard",
    category: "Order",
    description: "Shipment carrier card with live rating quotes, estimated transit times, and package dimensions.",
    tags: ["Fulfillment", "Rates", "Shipping Quotes"],
    props: [
      { name: "shipment", type: "FulfillmentShipment", required: true, description: "Shipment packages and destination details." },
      { name: "selectedCourier", type: "FulfillmentCourier", required: false, description: "Currently chosen courier." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier) => void", required: true, description: "Courier selection callback." },
    ],
    code: `import React, { useState } from "react";
import { FulfillmentShipmentCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function FulfillmentShipmentCardExample() {
  const [selected, setSelected] = useState<any>(null);

  const shipment = {
    index: 1,
    originName: "Central Warehouse IL",
    originAddress: "1400 Logistics Way, Joliet, IL 60431",
    couriers: [
      { courierCompanyId: 1, courierName: "FedEx Ground", courierType: "Ground", rate: 38.5, estimatedDeliveryDays: "2-3 business days" },
      { courierCompanyId: 2, courierName: "UPS 2nd Day Air", courierType: "Express", rate: 84.0, estimatedDeliveryDays: "2 business days" },
    ],
  };

  return (
    <div style={{ width: "100%" }}>
      <FulfillmentShipmentCard
        shipment={shipment as any}
        index={1}
        currency="USD"
        selectedCourier={selected}
        onSelectCourier={(c) => setSelected(c)}
      />
    </div>
  );
}`,
    render: function RenderFulfillmentShipmentCard() {
      const [selected, setSelected] = useState<any>(sampleShipmentPlan.availableCouriers[0]);
      return (
        <div style={{ width: "100%" }}>
          <FulfillmentShipmentCard
            shipment={sampleShipmentPlan as any}
            index={0}
            currency="USD"
            selectedCourier={selected}
            onSelectCourier={(c) => setSelected(c)}
            defaultExpanded
          />
        </div>
      );
    },
  },
  {
    id: "storefront-order-summary",
    name: "StorefrontOrderSummary",
    category: "Order",
    description: "Storefront checkout order summary displaying lines, promo discounts, subtotal, taxes, shipping, and checkout CTA.",
    tags: ["Checkout", "Summary", "Storefront"],
    props: [
      { name: "metrics", type: "Metrics", required: true, description: "Responsive storefront metrics kept for compatibility with storefront callers." },
      { name: "products", type: "ReactNode", required: true, description: "Products line amount or custom value." },
      { name: "discounts", type: "ReactNode", required: true, description: "Discount line amount or custom value." },
      { name: "packaging", type: "ReactNode", required: true, description: "Packaging line amount or custom value." },
      { name: "shipping", type: "ReactNode", required: true, description: "Shipping line amount or custom value." },
      { name: "insurance", type: "ReactNode", required: true, description: "Insurance line amount or custom value." },
      { name: "salesTax", type: "ReactNode", required: true, description: "Sales tax line amount or custom value." },
      { name: "total", type: "ReactNode", required: true, description: "Final order total." },
      { name: "footerContent", type: "ReactNode", required: false, description: "Optional checkout action or other footer content." },
    ],
    code: `import React from "react";
import { responsiveMetrics, StorefrontOrderSummary, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function StorefrontOrderSummaryExample() {
  return (
    <div style={{ width: "100%", maxWidth: 520 }}>
      <StorefrontOrderSummary
        metrics={responsiveMetrics(false, false, 520)}
        products="$378.00"
        discounts="−$20.00"
        packaging="$4.50"
        shipping="$15.00"
        insurance="$0.00"
        salesTax="$30.24"
        total="$407.74"
        footerContent={
          <StorefrontPressable className="ops-storefront-order-summary__checkout-button" onPress={() => alert("Proceeding to checkout...")}>
            Continue to checkout
          </StorefrontPressable>
        }
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%", maxWidth: 520 }}>
        <StorefrontOrderSummary
          metrics={responsiveMetrics(false, false, 520)}
          products="$378.00"
          discounts="−$20.00"
          packaging="$4.50"
          shipping="$15.00"
          insurance="$0.00"
          salesTax="$30.24"
          total="$407.74"
          footerContent={
            <StorefrontPressable className="ops-storefront-order-summary__checkout-button" onPress={() => alert("Proceeding to checkout...")}>
              Continue to checkout
            </StorefrontPressable>
          }
        />
      </div>
    ),
  },
];

export const orderCategory: FeatureGroup = {
  id: "Order",
  name: "Order & Fulfillment",
  icon: "order",
  badge: "4 Cards",
  description: "Order summaries, shipment fulfillment, storefront checkout, and saved payment methods with billing details.",
  components: [...orderComponents, ...paymentMethodComponents],
};
