import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OrderSummaryCard,
  OrderLineItemCard,
  PurchaseOrderProductCard,
  PurchaseOrderShipmentsPanel,
  FulfillmentShipmentCard,
  FulfillmentPlannerDialog,
  StorefrontCartItemCard,
  StorefrontOrderSummary,
  StorefrontPressable,
} from "@simplishelf/opscards";
import { sampleOrderLineItem, sampleOrderLines, sampleStorefrontCartItem } from "./data";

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
  { id: "subtotal", label: "Items Subtotal", value: "$4,280.00", detail: "32 items across 2 SKUs" },
  { id: "discount", label: "Volume Discount (8%)", value: "-$342.40", isDiscount: true },
  { id: "packaging", label: "Pallet Packaging & Handling", value: "$85.00" },
  { id: "shipping", label: "Freight Line-Haul (Zone 4)", value: "$260.00" },
  { id: "tax", label: "Estimated Taxes (HST 13%)", value: "$556.74" },
];

export default function OrderSummaryCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <OrderSummaryCard
        title="Purchase Order Summary"
        description="PO-2026-8819 · SimpliShelf Distribution"
        itemCount={32}
        lines={lines}
        total="$4,839.34"
        savings="Saved $342.40 today"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <OrderSummaryCard
          title="Purchase Order Summary"
          description="PO-2026-8819 · SimpliShelf Distribution"
          itemCount={32}
          lines={sampleOrderLines}
          total="$4,839.34"
          savings="Saved $342.40 today"
        />
      </div>
    ),
  },
  {
    id: "order-line-item-card",
    name: "OrderLineItemCard",
    category: "Order",
    description: "Detailed line item card displaying SKU metadata, unit count pills, tracking number, package status, and image.",
    tags: ["Fulfillment", "Warehouse", "Picking"],
    props: [
      { name: "data", type: "OrderLineItemCardData", required: true, description: "Order line item details with SKU, title, quantity, and status." },
      { name: "onClick", type: "(data: OrderLineItemCardData) => void", required: false, description: "Selection click handler." },
    ],
    code: `import React from "react";
import { OrderLineItemCard, type OrderLineItemCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const lineItem: OrderLineItemCardData = {
  id: "LINE-4401",
  title: "Thermal Shell Heavyweight Parka",
  sku: "ARC-TS-089-BLK",
  quantity: 24,
  price: 245.0,
  total: 5880.0,
  currency: "USD",
  unit: "pcs",
  status: "packed",
  trackingNumber: "FEDEX-8891029312",
  image: { src: "/products/quilted-jacket.jpg", alt: "Thermal shell parka" },
  notes: "Direct ship to Chicago Fulfillment Hub #4",
};

export default function OrderLineItemCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <OrderLineItemCard
        data={lineItem}
        onClick={(item) => alert(\`Line item: \${item.title}\`)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <OrderLineItemCard
          data={sampleOrderLineItem}
          onClick={(item) => console.log("Selected line:", item.title)}
        />
      </div>
    ),
  },
  {
    id: "purchase-order-product-card",
    name: "PurchaseOrderProductCard",
    category: "Order",
    description: "Specialized card for purchase order lines featuring interactive variant selectors, quantity incrementors, and inline unit price overrides.",
    tags: ["Purchase Orders", "Procurement", "Price Override"],
    props: [
      { name: "data", type: "any", required: true, description: "Product item record with variants and pricing." },
      { name: "onAddVariant", type: "() => void", required: false, description: "Callback when adding a variant." },
      { name: "onRemoveVariant", type: "() => void", required: false, description: "Callback when removing a variant." },
    ],
    code: `import React from "react";
import { PurchaseOrderProductCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product = {
  id: 101,
  title: "Thermal Shell Heavyweight Parka",
  brand: "ARC-OPS",
  price: 245.0,
  image: "/products/quilted-jacket.jpg",
  variants: [
    { id: 201, label: "Medium / Black", sku: "ARC-TS-M-BLK", price: 245.0, inStock: 45 },
    { id: 202, label: "Large / Black", sku: "ARC-TS-L-BLK", price: 245.0, inStock: 30 },
  ],
};

export default function PurchaseOrderProductCardExample() {
  return (
    <div style={{ maxWidth: 540 }}>
      <PurchaseOrderProductCard
        data={product}
        onAddVariant={() => alert("Added variant")}
        onRemoveVariant={() => alert("Removed variant")}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 540 }}>
        <PurchaseOrderProductCard
          data={{
            id: 101,
            title: "Thermal Shell Heavyweight Parka",
            brand: "ARC-OPS",
            currency: "USD",
            variants: [
              {
                id: 201,
                label: "Medium / Black",
                sku: "ARC-TS-M-BLK",
                price: 245.0,
                availableQuantity: 45,
                images: [{ src: "/products/quilted-jacket.jpg", alt: "Medium Black Parka" }],
              },
              {
                id: 202,
                label: "Large / Black",
                sku: "ARC-TS-L-BLK",
                price: 245.0,
                availableQuantity: 30,
                images: [{ src: "/products/quilted-jacket.jpg", alt: "Large Black Parka" }],
              },
            ],
          }}
          onAddToOrder={(sel) => alert(`Added variant ${sel.variantId} (qty ${sel.quantity})`)}
        />
      </div>
    ),
  },
  {
    id: "purchase-order-shipments-panel",
    name: "PurchaseOrderShipmentsPanel",
    category: "Order",
    description: "Multi-shipment dispatch summary card breaking down carrier allocations, tracking numbers, and package status.",
    tags: ["Shipments", "Dispatch", "Carriers"],
    props: [
      { name: "shipments", type: "any[]", required: true, description: "List of order shipments with tracking details." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Display currency code." },
    ],
    code: `import React from "react";
import { PurchaseOrderShipmentsPanel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const shipments = [
  {
    id: "SHIP-01",
    carrierName: "FedEx Freight Priority",
    trackingNumber: "FX-9918230912",
    status: "In Transit",
    cost: 260.0,
    packagesCount: 2,
    origin: "Chicago Depot #2",
    destination: "Toronto Logistics Terminal",
  },
];

export default function PurchaseOrderShipmentsPanelExample() {
  return (
    <div style={{ maxWidth: 540 }}>
      <PurchaseOrderShipmentsPanel shipments={shipments} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 540 }}>
        <PurchaseOrderShipmentsPanel
          shipments={[
            {
              id: "SHIP-01",
              carrierName: "FedEx Freight Priority",
              trackingNumber: "FX-9918230912",
              status: "In Transit",
              cost: 260.0,
              packagesCount: 2,
              origin: "Chicago Depot #2",
              destination: "Toronto Logistics Terminal",
            },
          ]}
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
    <div style={{ maxWidth: 560 }}>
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
      const [selected, setSelected] = useState<any>(null);
      const shipment = {
        pickupLocation: {
          pickupLocationId: 101,
          addressNickName: "Central Warehouse IL",
          address: {
            streetAddress: "1400 Logistics Way",
            city: "Joliet",
            state: "IL",
            postalCode: "60431",
            country: "US",
          },
        },
        totalWeightKgs: 4.5,
        totalQuantity: 12,
        products: [],
        packagesUsed: [],
        packagingCost: 4.5,
        availableCouriers: [
          {
            courierCompanyId: 1,
            courierName: "FedEx Ground",
            courierType: "Ground",
            rate: 38.5,
            estimatedDeliveryDays: "2-3 business days",
          },
          {
            courierCompanyId: 2,
            courierName: "UPS 2nd Day Air",
            courierType: "Express",
            rate: 84.0,
            estimatedDeliveryDays: "2 business days",
          },
        ],
      };
      return (
        <div style={{ maxWidth: 560 }}>
          <FulfillmentShipmentCard
            shipment={shipment as any}
            index={1}
            currency="USD"
            selectedCourier={selected}
            onSelectCourier={(c) => setSelected(c)}
          />
        </div>
      );
    },
  },
  {
    id: "fulfillment-planner-dialog",
    name: "FulfillmentPlannerDialog",
    category: "Order",
    description: "End-to-end multi-shipment rate optimizer and carrier booking dialog for warehouse dispatch managers.",
    tags: ["Modal", "Logistics Optimizer", "Booking"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Controls modal visibility." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback." },
      { name: "onConfirm", type: "() => void", required: true, description: "Booking confirmation submit handler." },
      { name: "shipments", type: "FulfillmentShipment[]", required: true, description: "Array of shipments with calculated boxes and courier quotes." },
    ],
    code: `import React, { useState } from "react";
import { FulfillmentPlannerDialog, AppButton } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function FulfillmentPlannerDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <AppButton variant="contained" onClick={() => setOpen(true)}>
        Open Fulfillment Planner
      </AppButton>
      <FulfillmentPlannerDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          alert("Shipments confirmed!");
          setOpen(false);
        }}
        shipments={[]}
        currency="USD"
      />
    </div>
  );
}`,
    render: function RenderFulfillmentPlannerDialog() {
      const [open, setOpen] = useState(false);
      const plan = {
        success: true,
        totalPackagingCost: 6.5,
        shipments: [
          {
            pickupLocation: {
              pickupLocationId: 1,
              addressNickName: "Main Depot",
              address: {
                streetAddress: "100 Logistics Way",
                city: "Chicago",
                state: "IL",
                postalCode: "60601",
                country: "US",
              },
            },
            totalWeightKgs: 3.2,
            totalQuantity: 10,
            products: [],
            packagesUsed: [],
            packagingCost: 6.5,
            availableCouriers: [
              { courierCompanyId: 1, courierName: "DHL Express", courierType: "Express", rate: 45.0, estimatedDeliveryDays: "1-2 days" },
              { courierCompanyId: 2, courierName: "FedEx Ground", courierType: "Ground", rate: 22.0, estimatedDeliveryDays: "3-5 days" },
            ],
          },
        ],
      };
      return (
        <div style={{ padding: "16px" }}>
          <button
            type="button"
            className="sandbox-btn"
            style={{ padding: "8px 16px", cursor: "pointer" }}
            onClick={() => setOpen(true)}
          >
            Launch Fulfillment Planner Dialog
          </button>
          <FulfillmentPlannerDialog
            open={open}
            onClose={() => setOpen(false)}
            onConfirm={() => {
              alert("Shipments confirmed!");
              setOpen(false);
            }}
            plan={plan as any}
            products={[{ productId: 101, title: "Thermal Parka", quantity: 10 }]}
            destination={{ streetAddress: "500 Main St", city: "New York", state: "NY", postalCode: "10001", country: "US" }}
            loadInventory={async () => []}
            currency="USD"
          />
        </div>
      );
    },
  },
  {
    id: "storefront-cart-item-card",
    name: "StorefrontCartItemCard",
    category: "Order",
    description: "Consumer cart item card featuring thumbnail, title, unit price, quantity incrementors, and remove confirmation.",
    tags: ["Shopping Cart", "Storefront", "Line Item"],
    props: [
      { name: "item", type: "CartItem", required: true, description: "Cart item record with product and quantity." },
      { name: "onChangeQuantity", type: "(delta: number) => void", required: false, description: "Quantity delta change callback." },
      { name: "onRemove", type: "() => void", required: false, description: "Remove item callback." },
      { name: "PressableComponent", type: "ComponentType", required: true, description: "Pressable component implementation." },
      { name: "styles", type: "any", required: true, description: "Storefront theme styles." },
    ],
    code: `import React, { useState } from "react";
import { StorefrontCartItemCard, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const item = {
  productId: 101,
  quantity: 2,
  product: {
    productId: 101,
    title: "AeroVent Minimalist Trench",
    price: 189.0,
    currency: "USD",
    mainImageUrl: "/products/quilted-jacket.jpg",
    sizeLabel: "Medium",
  },
};

export default function StorefrontCartItemCardExample() {
  const [qty, setQty] = useState(2);

  return (
    <div style={{ maxWidth: 420 }}>
      <StorefrontCartItemCard
        item={{ ...item, quantity: qty }}
        onChangeQuantity={(delta) => setQty(Math.max(1, qty + delta))}
        onRemove={() => alert("Item removed from cart")}
        PressableComponent={StorefrontPressable}
        styles={{}}
      />
    </div>
  );
}`,
    render: function RenderStorefrontCartItemCard() {
      const [qty, setQty] = useState(2);
      return (
        <div style={{ maxWidth: 420 }}>
          <StorefrontCartItemCard
            item={{ ...sampleStorefrontCartItem, quantity: qty }}
            variantMeta={["Midnight Black / XL", "Insulated"]}
            unitPriceLabel="$245.00"
            lineTotalLabel={`$${(245 * qty).toFixed(2)}`}
            pending={false}
            onSelectProduct={() => alert("Selected product")}
            onRemove={() => alert("Item removed from cart")}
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
      { name: "subtotal", type: "number", required: true, description: "Cart gross subtotal amount." },
      { name: "shipping", type: "number", required: false, default: "0", description: "Shipping cost." },
      { name: "tax", type: "number", required: false, default: "0", description: "Tax cost." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency symbol or code." },
      { name: "onCheckout", type: "() => void", required: false, description: "Checkout button callback." },
    ],
    code: `import React from "react";
import { StorefrontOrderSummary, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function StorefrontOrderSummaryExample() {
  return (
    <div style={{ maxWidth: 400 }}>
      <StorefrontOrderSummary
        subtotal={378.0}
        shipping={15.0}
        tax={30.24}
        discount={20.0}
        total={403.24}
        currency="USD"
        onCheckout={() => alert("Proceeding to checkout...")}
        PressableComponent={StorefrontPressable}
        styles={{}}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 400 }}>
        <StorefrontOrderSummary
          subtotal={378.0}
          shipping={15.0}
          tax={30.24}
          discount={20.0}
          total={403.24}
          currency="USD"
          onCheckout={() => alert("Proceeding to checkout...")}
          PressableComponent={StorefrontPressable}
          styles={{}}
        />
      </div>
    ),
  },
];

export const orderCategory: FeatureGroup = {
  id: "Order",
  name: "Order & Fulfillment",
  icon: "order",
  badge: "8 Cards",
  description: "Financial order summaries, multi-carrier fulfillment planners, line item cards, and storefront checkout widgets.",
  components: orderComponents,
};
