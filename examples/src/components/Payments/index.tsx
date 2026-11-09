import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  GrandTotalSummary,
  PurchaseOrderFinancialsPanel,
  StorefrontCreditCard,
  StorefrontSavedPaymentMethodCard,
  StorefrontPressable,
} from "@simplishelf/opscards";
import { sampleGrandTotals, sampleSavedCard } from "./data";

export const paymentsComponents: ComponentDoc[] = [
  {
    id: "grand-total-summary",
    name: "GrandTotalSummary",
    category: "Payments",
    description: "Purchase order balance card with dynamic packaging fee, freight calculation toggles, service fee inputs, and tax summary.",
    tags: ["Financials", "Totals", "Taxes"],
    props: [
      { name: "grandTotals", type: "GrandTotalsData", required: true, description: "Calculated gross, discount, subtotal, shipping, and net totals." },
      { name: "totalPackagingCost", type: "number", required: true, description: "Packaging cost." },
      { name: "totalShippingCost", type: "number", required: true, description: "Shipping cost." },
      { name: "shippingCalculated", type: "boolean", required: true, description: "Whether shipping rates have been fetched." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Display currency code." },
      { name: "isView", type: "boolean", required: false, default: "false", description: "Read-only summary view." },
    ],
    code: `import React from "react";
import { GrandTotalSummary } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const totals = {
  grossSubtotal: 4280.0,
  subtotal: 3937.6,
  discount: 342.4,
  packaging: 85.0,
  shipping: 260.0,
  total: 4839.34,
};

export default function GrandTotalSummaryExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <GrandTotalSummary
        grandTotals={totals}
        totalPackagingCost={85.0}
        totalShippingCost={260.0}
        shippingCalculated
        currency="USD"
        itemCount={32}
        isView
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <GrandTotalSummary
          grandTotals={sampleGrandTotals}
          totalPackagingCost={85.0}
          totalShippingCost={260.0}
          shippingCalculated
          currency="USD"
          itemCount={32}
          isView
        />
      </div>
    ),
  },
  {
    id: "purchase-order-financials-panel",
    name: "PurchaseOrderFinancialsPanel",
    category: "Payments",
    description: "Embedded financial overview panel presenting subtotal, taxes, shipping, and discount summaries inside PO inspection drawers.",
    tags: ["Financials", "PO Drawer", "Inspection"],
    props: [
      { name: "orderSummary", type: "OrderSummaryData", required: true, description: "Summary data containing totals, fees, and address." },
      { name: "shipmentCount", type: "number", required: true, description: "Total shipments planned." },
      { name: "itemCount", type: "number", required: true, description: "Total items in order." },
      { name: "currency", type: "string", required: false, description: "Optional explicit currency override." },
    ],
    code: `import React from "react";
import { PurchaseOrderFinancialsPanel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const summary = {
  productsSubtotal: 4280.0,
  totalDiscount: 342.4,
  packagingFee: 85.0,
  totalShipping: 260.0,
  serviceFee: 15.0,
  grandTotal: 4839.34,
  gstAmount: 541.74,
};

export default function PurchaseOrderFinancialsPanelExample() {
  return (
    <div style={{ maxWidth: 460 }}>
      <PurchaseOrderFinancialsPanel
        orderSummary={summary}
        shipmentCount={1}
        itemCount={32}
        currency="USD"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <PurchaseOrderFinancialsPanel
          orderSummary={{
            productsSubtotal: 4280.0,
            totalDiscount: 342.4,
            packagingFee: 85.0,
            totalShipping: 260.0,
            serviceFee: 15.0,
            grandTotal: 4839.34,
            gstAmount: 541.74,
          }}
          shipmentCount={1}
          itemCount={32}
          currency="USD"
        />
      </div>
    ),
  },
  {
    id: "storefront-credit-card",
    name: "StorefrontCreditCard",
    category: "Payments",
    description: "Realistic credit card input preview with real-time card brand detection (Visa, Mastercard, Amex, Discover) and Luhn algorithm validation.",
    tags: ["Credit Card", "Payment Method", "Storefront"],
    props: [
      { name: "cardNumber", type: "string", required: true, description: "16-digit card number draft." },
      { name: "cardholderName", type: "string", required: false, description: "Name on card." },
      { name: "expiryMonth", type: "string", required: false, description: "Expiry month MM." },
      { name: "expiryYear", type: "string", required: false, description: "Expiry year YY." },
      { name: "cvv", type: "string", required: false, description: "Card CVV/CVC security code." },
      { name: "onCardChange", type: "(field: string, value: string) => void", required: false, description: "Form input change callback." },
    ],
    code: `import React, { useState } from "react";
import { StorefrontCreditCard, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function StorefrontCreditCardExample() {
  const [number, setNumber] = useState("4242424242424242");
  const [name, setName] = useState("Alex Vance");
  const [expiry, setExpiry] = useState("12/28");
  const [cvv, setCvv] = useState("123");

  return (
    <div style={{ maxWidth: 420 }}>
      <StorefrontCreditCard
        cardNumber={number}
        cardholderName={name}
        expiry={expiry}
        cvv={cvv}
        onChangeCardNumber={setNumber}
        onChangeCardholderName={setName}
        onChangeExpiry={setExpiry}
        onChangeCvv={setCvv}
        PressableComponent={StorefrontPressable}
        styles={{}}
      />
    </div>
  );
}`,
    render: function RenderStorefrontCreditCard() {
      const [number, setNumber] = useState("4242424242424242");
      const [name, setName] = useState("Alex Vance");
      const [expiry, setExpiry] = useState("12/28");
      const [cvv, setCvv] = useState("123");
      return (
        <div style={{ maxWidth: 420 }}>
          <StorefrontCreditCard
            cardNumber={number}
            cardholderName={name}
            expiry={expiry}
            cvv={cvv}
            onChangeCardNumber={setNumber}
            onChangeCardholderName={setName}
            onChangeExpiry={setExpiry}
            onChangeCvv={setCvv}
            PressableComponent={StorefrontPressable}
            styles={{}}
          />
        </div>
      );
    },
  },
  {
    id: "storefront-saved-payment-method-card",
    name: "StorefrontSavedPaymentMethodCard",
    category: "Payments",
    description: "Saved card wallet tile showing brand badge, masked last 4 digits, expiry date, default card indicator, and delete action.",
    tags: ["Wallet", "Saved Cards", "Storefront"],
    props: [
      { name: "card", type: "StorefrontSavedPaymentMethodCardData", required: true, description: "Card brand, last 4 digits, and default flag." },
      { name: "onSelect", type: "() => void", required: false, description: "Card selection callback." },
      { name: "onDelete", type: "() => void", required: false, description: "Delete card callback." },
      { name: "PressableComponent", type: "ComponentType", required: true, description: "Pressable component implementation." },
      { name: "styles", type: "any", required: true, description: "Storefront theme styles." },
    ],
    code: `import React from "react";
import { StorefrontSavedPaymentMethodCard, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const card = {
  id: 1,
  cardBrand: "visa",
  last4: "4242",
  expiryMonth: 12,
  expiryYear: 28,
  cardholderName: "Alex Vance",
  isDefault: true,
};

export default function SavedPaymentMethodCardExample() {
  return (
    <div style={{ maxWidth: 380 }}>
      <StorefrontSavedPaymentMethodCard
        card={card as any}
        onSelect={() => alert("Card selected")}
        onDelete={() => alert("Card deleted")}
        PressableComponent={StorefrontPressable}
        styles={{}}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 380 }}>
        <StorefrontSavedPaymentMethodCard
          card={sampleSavedCard as any}
          onSelect={() => alert("Card selected")}
          onDelete={() => alert("Card deleted")}
          PressableComponent={StorefrontPressable}
          styles={{}}
        />
      </div>
    ),
  },
];

export const paymentsCategory: FeatureGroup = {
  id: "Payments",
  name: "Payments & Billing",
  icon: "credit-card",
  badge: "4 Cards",
  description: "Checkout balance calculators, credit card inputs, saved payment wallets, and tax breakdown panels.",
  components: paymentsComponents,
};
