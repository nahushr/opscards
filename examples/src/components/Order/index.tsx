import { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import type { CountryCode } from "libphonenumber-js";
import { AppButton } from "@simplishelf/polyform/mui";
import { PhoneInput, SelectInput, TextFieldInput } from "@simplishelf/polyform";
import type {
  CardBrand,
  CustomAllocationPackageOption,
  CustomAllocationProduct,
  CustomAllocationPickupLocation,
  FulfillmentCourier,
  FulfillmentShipment,
  StorefrontSavedPaymentMethodBillingAddress,
  StorefrontSavedPaymentMethodCardData,
} from "@simplishelf/opscards";
import {
  detectCardBrand,
  formatCardNumber,
  OrderSummaryCard,
  PolyFormActionButton,
  passesLuhn,
  FulfillmentShipmentCard,
  CustomShipmentAllocationCard,
  ShipmentPickupLocationCard,
  AvailableCouriersCard,
  ShipmentPackagesList,
  StorefrontOrderSummary,
  StorefrontPressable,
  responsiveMetrics,
  StorefrontSavedPaymentMethodCard,
  GridPurchaseOrderCell,
  OpsModal,
  OpsModalActions,
  OpsModalContent,
} from "@simplishelf/opscards";
import {
  sampleOrderLines,
  sampleShipmentPlans,
  sampleSavedCards,
  sampleGridPurchaseOrder,
  sample500PickupLocations,
  sampleCustomAllocationProducts,
} from "./data";

function OrderSummaryCardPreview(): JSX.Element {
  const [shippingCalculated, setShippingCalculated] = useState(false);
  const lines = sampleOrderLines.map((line) => {
    if (line.id !== "packaging" && line.id !== "shipping") return line;
    return { ...line, value: shippingCalculated ? line.value : "Pending", pending: !shippingCalculated };
  });

  return (
    <div style={{ width: "100%" }}>
      <OrderSummaryCard
        title="Purchase Order Summary"
        description="PO-2026-8819 · SimpliShelf Distribution"
        itemCount={3}
        lines={lines}
        totalLabel="💳 Order total"
        total={shippingCalculated ? "$407.74" : "$388.24"}
        totalDetail={shippingCalculated
          ? "Includes $81.78 tax, packaging and shipping."
          : "Includes $81.78 tax. Packaging and shipping are not included yet."}
        savings="$20.00"
        action={(
          <PolyFormActionButton
            appearance="teal"
            fullWidth
            disabled={shippingCalculated}
            onClick={() => setShippingCalculated(true)}
          >
            {shippingCalculated ? "Shipping calculated" : "Calculate shipping"}<span aria-hidden="true">&nbsp; →</span>
          </PolyFormActionButton>
        )}
        actionDetail={shippingCalculated ? "Packaging and shipping rates are included." : "Add delivery details to finalize your total."}
      />
    </div>
  );
}

const sampleCustomPackageOptions: CustomAllocationPackageOption[] = [
  {
    packageInfo: {
      packageId: 34,
      packageName: "Insulated shipping carton",
      packageType: "Fragile",
      pricePerUnit: 9.25,
      length: 60,
      breadth: 40,
      height: 35,
      maxWeight: 25,
      images: [
        { url: "/products/packing-kit.svg", label: "Insulated shipping carton - Exterior & seal" },
        { url: "/products/quilted-jacket.jpg", label: "Insulated shipping carton - Foam insulation layer" },
        { url: "/products/field-jacket.svg", label: "Insulated shipping carton - 60×40×35 cm specs" },
        { url: "/products/outerwear-rack.jpg", label: "Insulated shipping carton - Pallet storage layout" },
        { url: "/products/packing-kit.svg", label: "Insulated shipping carton - Fragile & orientation labels" },
      ],
    },
    tareWeightKgs: 0.45,
    availableQuantity: 10,
  },
  {
    packageInfo: {
      packageId: 35,
      packageName: "Reinforced apparel carton",
      packageType: "Double-wall carton",
      pricePerUnit: 6.5,
      length: 50,
      breadth: 40,
      height: 32,
      maxWeight: 20,
      images: [
        { url: "/products/packing-kit.svg", label: "Reinforced apparel carton - Double-wall kraft finish" },
        { url: "/products/field-jacket.svg", label: "Reinforced apparel carton - Fluting structure" },
        { url: "/products/outerwear-rack.jpg", label: "Reinforced apparel carton - 50×40×32 cm footprint" },
        { url: "/products/quilted-jacket.jpg", label: "Reinforced apparel carton - Compression test spec" },
        { url: "/products/packing-kit.svg", label: "Reinforced apparel carton - Barcode scan surface" },
      ],
    },
    tareWeightKgs: 0.32,
    availableQuantity: 20,
  },
  {
    packageInfo: {
      packageId: 36,
      packageName: "Thermal accessory mailer",
      packageType: "Padded mailer",
      pricePerUnit: 2.75,
      length: 38,
      breadth: 28,
      height: 8,
      maxWeight: 5,
      images: [
        { url: "/products/packing-kit.svg", label: "Thermal accessory mailer - Moisture barrier outer shell" },
        { url: "/products/quilted-jacket.jpg", label: "Thermal accessory mailer - Bubble cushion lining" },
        { url: "/products/field-jacket.svg", label: "Thermal accessory mailer - 38×28×8 cm self-seal flap" },
        { url: "/products/outerwear-rack.jpg", label: "Thermal accessory mailer - Bulk transit container" },
        { url: "/products/packing-kit.svg", label: "Thermal accessory mailer - Return service indicator" },
      ],
    },
    tareWeightKgs: 0.12,
    availableQuantity: 40,
  },
];

const allocationPreviewLocations: CustomAllocationPickupLocation[] = Array.from({ length: 1000 }, (_, index) => {
  const base = sample500PickupLocations[index % sample500PickupLocations.length];
  if (index >= 7) return {
    ...base,
    pickupLocationId: index + 701,
    addressNickName: index < 500 ? base.addressNickName : `${base.address?.city ?? "Regional"} Logistics Hub ${index + 1}`,
  };
  const origins = [
    ["Chicago Fulfillment Hub", "Chicago", "IL", "60605", 41.86, -87.63],
    ["Rockford Regional Hub", "Rockford", "IL", "61101", 42.27, -89.09],
    ["Milwaukee Distribution", "Milwaukee", "WI", "53202", 43.04, -87.91],
    ["South Bend Depot", "South Bend", "IN", "46601", 41.67, -86.25],
    ["Indianapolis Fulfillment", "Indianapolis", "IN", "46201", 39.77, -86.16],
    ["Grand Rapids Distribution", "Grand Rapids", "MI", "49503", 42.96, -85.67],
    ["Aurora Reserve", "Aurora", "IL", "60505", 41.76, -88.32],
  ] as const;
  const [name, city, state, postalCode, latitude, longitude] = origins[index];
  return {
    pickupLocationId: index + 701, addressNickName: name,
    address: {
      streetAddress: `${180 + index * 27} Logistics Way`, streetAddress2: `Receiving bay ${index + 1}`,
      city, state, postalCode, country: "US", latitude, longitude,
      nameOnAddress: "Receiving desk", phoneOnAddress: "+1 312 555 0140",
      emailOnAddress: `receiving+${postalCode}@example.com`,
    },
  };
});

const allocationPreviewProducts: CustomAllocationProduct[] = Array.from({ length: 300 }, (_, index) => {
  const base = sampleCustomAllocationProducts[index % sampleCustomAllocationProducts.length];
  const sku = `${base.variant?.sku ?? base.product.sku ?? "SKU"}-${index + 1}`;
  const [size, color] = base.variant?.sizeLabel?.split(" / ") ?? [];
  const id = 10000 + index;
  const quantity = 2 + index % 7;
  const primary = 701 + index % 6;
  return {
    ...base, lineId: `line-${index + 1}`, lengthCm: 16 + index % 8, breadthCm: 12 + index % 4, heightCm: 4 + index % 3,
    allocatedQuantity: quantity, productVariantId: id,
    product: { ...base.product, productId: id, sku },
    variant: { ...base.variant, productVariantId: id, sku, sizeLabel: size, colorLabel: color ?? "Black", color: "#36423b" },
    pickupLocationQuantities: index >= 292
      ? {} : index >= 288 ? { 707: quantity } : { [primary]: quantity + 5, [701 + (index + 1) % 6]: quantity + 2 },
  };
});

const allocationPreviewPackages = allocationPreviewLocations.slice(0, 6).flatMap(location =>
  sampleCustomPackageOptions.map(option => ({
    ...option, pickupLocationId: location.pickupLocationId, availableQuantity: 70,
    maxUnitsPerBox: option.packageInfo.packageId === 36 ? 5 : 18,
  })),
);

function CustomShipmentAllocationCardPreview(): JSX.Element {

  return (
    <div style={{ width: "100%" }}>
      <CustomShipmentAllocationCard
        shipmentId="SO-701"
        pickupLocations={allocationPreviewLocations}
        products={allocationPreviewProducts}
        packageOptions={allocationPreviewPackages}
        deliveryAddress={{ city: "Chicago", state: "IL", postalCode: "60605", country: "US", latitude: 41.87, longitude: -87.62 }}
        currency="USD"
        onGetCarriers={async request => {
          const weight = request.totalWeightKgs;
          return [
            {
              courierCompanyId: 1,
              providerRateId: "fedex-freight",
              courierName: "FedEx Freight Priority",
              courierType: "Freight",
              providerImage: "/carriers/fedex.svg",
              rate: Number((180 + weight * 2.5).toFixed(2)),
              estimatedDeliveryDays: "2–3",
              edd: "2026-11-14T12:00:00",
              rating: 4.9,
              deliveryPerformance: 98.4,
              cutoffTime: "17:00 EST",
              podAvailable: "Digital signature on delivery",
              realtimeTracking: "Live GPS updates enabled",
            },
            {
              courierCompanyId: 2,
              providerRateId: "ups-ground-freight",
              courierName: "UPS Ground Freight",
              courierType: "Ground",
              providerImage: "/carriers/ups.svg",
              rate: Number((195 + weight * 2.8).toFixed(2)),
              estimatedDeliveryDays: "3–4",
              edd: "2026-11-15T12:00:00",
              rating: 4.8,
              deliveryPerformance: 97.2,
              cutoffTime: "16:30 EST",
              podAvailable: "Photo proof on delivery",
              realtimeTracking: "Milestone & checkpoint tracking",
            },
            {
              courierCompanyId: 3,
              providerRateId: "dhl-express-freight",
              courierName: "DHL Express Freight",
              courierType: "Express",
              providerImage: "/carriers/dhl.svg",
              rate: Number((220 + weight * 3.1).toFixed(2)),
              estimatedDeliveryDays: "1–2",
              edd: "2026-11-13T12:00:00",
              rating: 4.95,
              deliveryPerformance: 99.1,
              cutoffTime: "18:00 EST",
              podAvailable: "Direct courier handover",
              realtimeTracking: "Realtime telematics & temperature monitoring",
            },
          ];
        }}
        onSelectCourier={() => undefined}
      />
    </div>
  );
}

const DEFAULT_ALLOCATED_PRODUCT_IDS = [101, 102];
const DEFAULT_INITIAL_PRODUCT_QUANTITIES = { 101: 15, 102: 10 };

function ShipmentPickupLocationCardPreview(): JSX.Element {
  const location = sample500PickupLocations[0];
  const products = sampleCustomAllocationProducts;
  const [isRemoved, setIsRemoved] = useState<boolean>(false);

  if (isRemoved) {
    return (
      <div style={{ width: "100%", padding: "28px", textAlign: "center", background: "#fbfdfb", border: "1.5px dashed #d5e5db", borderRadius: "12px" }}>
        <p style={{ margin: "0 0 12px", color: "#193442", fontWeight: 600 }}>Shipment was removed.</p>
        <AppButton variant="outlined" size="small" onClick={() => setIsRemoved(false)}>
          Restore shipment preview
        </AppButton>
      </div>
    );
  }

  return (
    <div style={{ width: "100%" }}>
      <ShipmentPickupLocationCard
        shipmentNumber={1}
        totalShipments={1}
        location={location}
        products={products}
        allocatedProductIds={DEFAULT_ALLOCATED_PRODUCT_IDS}
        initialProductQuantities={DEFAULT_INITIAL_PRODUCT_QUANTITIES}
        packageOptions={sampleCustomPackageOptions}
        currency="USD"
        onRemove={() => setIsRemoved(true)}
        onGetCarriers={async request => {
          const weight = request.totalWeightKgs;
          return [
            {
              courierCompanyId: 1,
              providerRateId: "fedex-freight",
              courierName: "FedEx Freight Priority",
              courierType: "Freight",
              providerImage: "/carriers/fedex.svg",
              rate: Number((180 + weight * 2.5).toFixed(2)),
              estimatedDeliveryDays: "2–3",
              edd: "2026-11-14T12:00:00",
              rating: 4.9,
              deliveryPerformance: 98.4,
              cutoffTime: "17:00 EST",
              podAvailable: "Digital signature on delivery",
              realtimeTracking: "Live GPS updates enabled",
            },
            {
              courierCompanyId: 2,
              providerRateId: "ups-ground-freight",
              courierName: "UPS Ground Freight",
              courierType: "Ground",
              providerImage: "/carriers/ups.svg",
              rate: Number((195 + weight * 2.8).toFixed(2)),
              estimatedDeliveryDays: "3–4",
              edd: "2026-11-15T12:00:00",
              rating: 4.8,
              deliveryPerformance: 97.2,
              cutoffTime: "16:30 EST",
              podAvailable: "Photo proof on delivery",
              realtimeTracking: "Milestone & checkpoint tracking",
            },
          ];
        }}
        onSelectCourier={() => undefined}
      />
    </div>
  );
}

function AvailableCouriersCardPreview(): JSX.Element {
  const couriers = sampleShipmentPlans[0].availableCouriers ?? [];
  const [selectedCourier, setSelectedCourier] = useState<FulfillmentCourier | undefined>(couriers[0]);

  return (
    <div style={{ width: "100%", maxWidth: 640 }}>
      <AvailableCouriersCard
        card
        couriers={couriers}
        selectedCourier={selectedCourier}
        onSelectCourier={setSelectedCourier}
        currency="USD"
        title="Available couriers"
      />
    </div>
  );
}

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
      { name: "action", type: "ReactNode", required: false, description: "Host-owned action below the total, such as a Calculate shipping button." },
    ],
    code: `import React from "react";
import { OrderSummaryCard, PolyFormActionButton } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const lines = [
  { id: "subtotal", label: "🛍️ Products", value: "$378.00" },
  { id: "discount", label: "🏷️ Discounts", value: "−$20.00", tone: "discount" },
  { id: "packaging", label: "📦 Packaging", value: "$4.50" },
  { id: "shipping", label: "🚚 Shipping", value: "$15.00" },
  { id: "insurance", label: "🛡️ Insurance", value: "$0.00" },
  { id: "tax", label: "🧾 Sales tax", value: "$30.24" },
];

export default function OrderSummaryCardExample({ onCalculateShipping }) {
  return (
    <div style={{ width: "100%" }}>
      <OrderSummaryCard
        title="Purchase Order Summary"
        description="PO-2026-8819 · SimpliShelf Distribution"
        lines={lines}
        totalLabel="💳 Order total"
        total="$407.74"
        savings="$20.00"
        action={<PolyFormActionButton appearance="teal" fullWidth onClick={onCalculateShipping}>Calculate shipping →</PolyFormActionButton>}
      />
    </div>
  );
}`,
    render: () => <OrderSummaryCardPreview />,
  },
  {
    id: "fulfillment-shipment-card",
    name: "FulfillmentShipmentCard",
    category: "Order",
    description: "Compare courier rates across multiple shipments and see the combined packaging and shipping total.",
    tags: ["Fulfillment", "Rates", "Shipping Quotes"],
    props: [
      { name: "shipments", type: "FulfillmentShipment[]", required: true, description: "Shipment packages and pickup locations to render together. The existing shipment prop still accepts a single shipment." },
      { name: "selectedCouriers", type: "Array<FulfillmentCourier | undefined>", required: false, description: "Selected courier for each shipment, in the same order as shipments." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier, shipmentIndex: number) => void", required: true, description: "Courier selection callback with the shipment's zero-based array index." },
      { name: "currency", type: "string", required: true, description: "Currency used for each shipment and the combined total." },
    ],
    code: `import React, { useState } from "react";
import { FulfillmentShipmentCard, type FulfillmentCourier, type FulfillmentShipment } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function FulfillmentShipmentCardExample() {
  const shipments: FulfillmentShipment[] = [
    {
      pickupLocation: { pickupLocationId: 701, addressNickName: "Chicago Fulfillment Hub #4", address: { streetAddress: "1400 Logistics Way", city: "Joliet", state: "IL", postalCode: "60431", country: "US" } },
      totalWeightKgs: 14.8,
      totalQuantity: 24,
      products: [{ product: { productId: 101, title: "Thermal Shell Heavyweight Parka" }, allocatedQuantity: 24 }],
      packagesUsed: [{ packageInfo: { packageId: 34, packageName: "Insulated shipping carton", packageType: "Fragile" }, quantityUsed: 3, totalCost: 18.5, productDetails: [{ productId: 101, quantity: 24 }] }],
      packagingCost: 18.5,
      availableCouriers: [
        { courierCompanyId: 1, courierName: "FedEx Freight Priority", courierType: "Freight", rate: 260, estimatedDeliveryDays: "2–3" },
        { courierCompanyId: 2, courierName: "UPS Ground Freight", courierType: "Ground", rate: 284.5, estimatedDeliveryDays: "3–4" },
      ],
    },
    {
      pickupLocation: { pickupLocationId: 702, addressNickName: "Toronto Crossdock #2", address: { streetAddress: "66 Carrier Loop", city: "Mississauga", state: "ON", postalCode: "L5B 1M5", country: "Canada" } },
      totalWeightKgs: 8.6,
      totalQuantity: 12,
      products: [{ product: { productId: 102, title: "Insulated alpine gloves" }, allocatedQuantity: 12 }],
      packagesUsed: [{ packageInfo: { packageId: 41, packageName: "Regional dispatch carton", packageType: "Double-wall carton" }, quantityUsed: 1, totalCost: 12.25, productDetails: [{ productId: 102, quantity: 12 }] }],
      packagingCost: 12.25,
      availableCouriers: [
        { courierCompanyId: 4, courierName: "DHL Express", courierType: "Cross-border", rate: 112, estimatedDeliveryDays: "2–3" },
        { courierCompanyId: 5, courierName: "UPS Standard", courierType: "International", rate: 96.75, estimatedDeliveryDays: "3–5" },
      ],
    },
  ];
  const [selectedCouriers, setSelectedCouriers] = useState<Array<FulfillmentCourier | undefined>>([
    shipments[0].availableCouriers[0],
    shipments[1].availableCouriers[1],
  ]);

  return <FulfillmentShipmentCard
    shipments={shipments}
    currency="USD"
    selectedCouriers={selectedCouriers}
    onSelectCourier={(courier, shipmentIndex) => setSelectedCouriers((current) =>
      current.map((selected, index) => index === shipmentIndex ? courier : selected)
    )}
  />;
}`,
    render: function RenderFulfillmentShipmentCard() {
      const [selectedCouriers, setSelectedCouriers] = useState<Array<FulfillmentCourier | undefined>>([
        sampleShipmentPlans[0].availableCouriers[0],
        sampleShipmentPlans[1].availableCouriers[1],
      ]);
      return (
        <div style={{ width: "100%" }}>
          <FulfillmentShipmentCard
            shipments={sampleShipmentPlans as FulfillmentShipment[]}
            currency="USD"
            selectedCouriers={selectedCouriers}
            onSelectCourier={(courier, shipmentIndex) => setSelectedCouriers((current) =>
              current.map((selected, index) => index === shipmentIndex ? courier : selected)
            )}
          />
        </div>
      );
    },
  },
  {
    id: "available-couriers-card",
    name: "AvailableCouriersCard",
    category: "Order",
    description: "Compare carrier rates with live service options, delivery estimates, transit times, and expandable full metadata.",
    tags: ["Carrier Rates", "Shipping Quotes", "Couriers", "Fulfillment"],
    props: [
      { name: "couriers", type: "FulfillmentCourier[]", required: true, description: "List of shipping carrier rate quotes to display." },
      { name: "selectedCourier", type: "FulfillmentCourier", required: false, description: "Currently chosen carrier option." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier) => void", required: false, description: "Callback fired when a user selects a carrier." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency symbol or code." },
      { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps in an OpsCard surface with borders, padding, and subtle elevation." },
      { name: "title", type: "ReactNode", required: false, default: "'Available couriers'", description: "Section heading title or false to hide." },
      { name: "showDeliveryEstimate", type: "boolean", required: false, default: "true", description: "Whether to display the transit time and estimated delivery summary card." },
      { name: "showMetadata", type: "boolean", required: false, default: "true", description: "Whether to display the expandable details and raw JSON metadata accordion." },
      { name: "readOnly", type: "boolean", required: false, default: "false", description: "Disables radio selections." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Shows loading text while rates are being fetched." },
      { name: "error", type: "ReactNode", required: false, description: "Displays an error message if carrier rate retrieval failed." },
    ],
    code: `import React, { useState } from "react";
import { AvailableCouriersCard, type FulfillmentCourier } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const couriers: FulfillmentCourier[] = [
  {
    courierCompanyId: 1,
    courierName: "FedEx Freight Priority",
    courierType: "Freight",
    providerImage: "/carriers/fedex.svg",
    rate: 260.00,
    estimatedDeliveryDays: "2–3",
    edd: "2026-11-14T12:00:00",
  },
  {
    courierCompanyId: 2,
    courierName: "UPS Ground Freight",
    courierType: "Ground",
    providerImage: "/carriers/ups.svg",
    rate: 284.50,
    estimatedDeliveryDays: "3–4",
    edd: "2026-11-15T12:00:00",
  },
  {
    courierCompanyId: 3,
    courierName: "DHL Express Freight",
    courierType: "Express",
    providerImage: "/carriers/dhl.svg",
    rate: 312.00,
    estimatedDeliveryDays: "1–2",
    edd: "2026-11-13T12:00:00",
  },
];

export default function AvailableCouriersExample() {
  const [selectedCourier, setSelectedCourier] = useState<FulfillmentCourier | undefined>(couriers[0]);

  return (
    <div style={{ width: "100%", maxWidth: 640 }}>
      <AvailableCouriersCard
        card
        couriers={couriers}
        selectedCourier={selectedCourier}
        onSelectCourier={setSelectedCourier}
        currency="USD"
      />
    </div>
  );
}`,
    render: () => <AvailableCouriersCardPreview />,
  },
  {
    id: "custom-shipment-allocation-card",
    name: "CustomShipmentAllocationCard",
    category: "Order",
    description: "Allocate a large order from a searchable product queue. Review suggested pickups and packages, adjust individual placements, and quote every packed shipment together.",
    tags: ["Fulfillment", "Custom Allocation", "Carrier Rates"],
    props: [
      { name: "shipmentId", type: "string | number", required: false, description: "Order identifier used in shipment quote requests." },
      { name: "pickupLocations", type: "CustomAllocationPickupLocation[]", required: true, description: "Fulfillment origins with location labels, addresses, and optional contact details and coordinates." },
      { name: "products", type: "CustomAllocationProduct[]", required: true, description: "Order lines with identifiers, per-location stock, quantity, weight, and packable dimensions." },
      { name: "packageOptions", type: "CustomAllocationPackageOption[]", required: true, description: "Carton dimensions, weight and unit limits, tare, and optional origin-specific inventory." },
      { name: "deliveryAddress", type: "AddressPoint | string", required: false, description: "Destination used for proximity ranking. Supply coordinates when available." },
      { name: "autoSuggest", type: "boolean", required: false, default: "true", description: "Prepare a shipment draft automatically, or start from an empty plan." },
      { name: "onGetCarriers", type: "(request: CustomShipmentAllocationRequest) => Promise<FulfillmentCourier[]>", required: false, description: "Gets rates for the actual boxes, contents, and weights of one shipment. The card calls this in a batch across origins." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier, request: CustomShipmentAllocationRequest) => void", required: false, description: "Receives each default lowest valid rate and subsequent manual changes." },
      { name: "onAllocationChange", type: "(shipments: readonly CustomShipmentAllocationRequest[]) => void", required: false, description: "Receives the packed draft when a placement changes." },
    ],
    code: `import { CustomShipmentAllocationCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function CustomAllocationExample() {
  return (
    <CustomShipmentAllocationCard
      shipmentId="SO-701"
      deliveryAddress={{ city: "Chicago", state: "IL", postalCode: "60605", country: "US" }}
      pickupLocations={[{
        pickupLocationId: 701,
        addressNickName: "Chicago Fulfillment Hub",
        address: { streetAddress: "180 Logistics Way", city: "Chicago", state: "IL",
          postalCode: "60605", country: "US", nameOnAddress: "Receiving desk",
          phoneOnAddress: "+1 312 555 0140", emailOnAddress: "receiving@example.com" },
      }]}
      products={[{
        lineId: "po-701-1", product: { productId: 101, title: "Thermal Shell Parka",
          brand: "ARC-OPS", sku: "ARC-TS-089", mainImageUrl: "/products/quilted-jacket.jpg" },
        allocatedQuantity: 8, unitWeightKgs: 0.62,
        lengthCm: 20, breadthCm: 14, heightCm: 5,
        pickupLocationQuantities: { 701: 14 },
      }]}
      packageOptions={[{
        pickupLocationId: 701,
        packageInfo: { packageId: 35, packageName: "Reinforced carton", packageType: "Carton",
          length: 50, breadth: 40, height: 32, maxWeight: 20 },
        tareWeightKgs: 0.32, availableQuantity: 10, maxUnitsPerBox: 12,
      }]}
      onGetCarriers={async request => [{
        courierCompanyId: 1, courierName: "Example Ground", courierType: "Ground",
        estimatedDeliveryDays: "2–3", rate: 15 + request.totalWeightKgs * 2,
      }]}
    />
  );
}`,
    render: () => <CustomShipmentAllocationCardPreview />,
  },
  {
    id: "shipment-pickup-location-card",
    name: "ShipmentPickupLocationCard",
    category: "Order",
    description: "Standalone fulfillment shipment card for a pickup origin with multi-product allocation, packaging box selection with 1/5 photo galleries, per-package item breakdowns, and real-time total package weights.",
    tags: ["Fulfillment", "Pickup Location", "Packaging", "Weight Breakdown"],
    props: [
      { name: "location", type: "CustomAllocationPickupLocation", required: true, description: "Fulfillment origin with location ID, address, and available inventory." },
      { name: "products", type: "CustomAllocationProduct[]", required: true, description: "Catalog products that can be packed and shipped from this origin." },
      { name: "packageOptions", type: "CustomAllocationPackageOption[]", required: true, description: "Packaging boxes available with tare weights, dimensions, and image galleries." },
      { name: "allocatedProductIds", type: "number[]", required: false, description: "Product IDs initially allocated to this shipment." },
      { name: "initialProductQuantities", type: "Record<number, number>", required: false, description: "Map of productId to initial allocated quantity." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency symbol or code." },
      { name: "onGetCarriers", type: "(request: CustomShipmentAllocationRequest) => Promise<FulfillmentCourier[]>", required: false, description: "Calculates carrier rates based on exact package gross weights." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier, request: CustomShipmentAllocationRequest) => void", required: false, description: "Triggered when a carrier is selected." },
      { name: "onRemove", type: "() => void", required: false, description: "Optional callback invoked when user clicks Remove to delete this shipment." },
    ],
    code: `import React, { useState } from "react";
import {
  ShipmentPickupLocationCard,
  type CustomAllocationPickupLocation,
  type CustomAllocationProduct,
  type CustomAllocationPackageOption,
} from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ShipmentPickupLocationExample() {
  return (
    <ShipmentPickupLocationCard
      shipmentNumber={1}
      totalShipments={1}
      location={location}
      products={products}
      allocatedProductIds={[101, 102]} // Multi-product shipment: Parka + Gloves
      initialProductQuantities={{ 101: 15, 102: 10 }} // 15 Parkas, 10 Gloves
      packageOptions={packageOptions}
      currency="USD"
      onGetCarriers={async request => {
        return await shippingApi.calculateRates(request);
      }}
    />
  );
}`,
    render: () => <ShipmentPickupLocationCardPreview />,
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
  {
    id: "grid-purchase-order-cell",
    name: "GridPurchaseOrderCell",
    category: "Order",
    description: "Purchase-order card or grid cell with order number, vendor, status chip, priority chip, and expected delivery date. Set card={true} to include an OpsCards card surface.",
    tags: ["Purchase Orders", "Vendor", "Delivery", "Status", "Priority", "Card", "Grid Cells"],
    props: [
      { name: "data", type: "GridPurchaseOrderCellData", required: true, description: "Order number, vendor, status, priority, and expected delivery." },
      { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps the cell in an OpsCard surface with borders, padding, and subtle elevation." },
      { name: "labels", type: "GridPurchaseOrderCellLabels", required: false, description: "Override the heading and vendor/delivery labels." },
    ],
    code: `import React from "react";
import { GridPurchaseOrderCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const purchaseOrder = ${JSON.stringify(sampleGridPurchaseOrder, null, 2)};

export default function GridPurchaseOrderCellExample() {
  return (
    <div style={{ width: "min(100%, 480px)" }}>
      <GridPurchaseOrderCell data={purchaseOrder} card />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 480px)" }}>
        <GridPurchaseOrderCell data={sampleGridPurchaseOrder} card />
      </div>
    ),
  },
  {
    id: "shipment-packages-list",
    name: "ShipmentPackagesList",
    category: "Order",
    description: "Expanded package parcel list displaying box numbers, individual weight tags, and assigned items.",
    tags: ["Parcels", "Packing List", "Logistics", "Fulfillment"],
    props: [
      { name: "shipment", type: "any", required: true, description: "Shipment with nested package cartons and items." },
      { name: "formatCost", type: "(val: number) => string", required: false, description: "Custom currency formatter." },
    ],
    code: `import React from "react";
import { ShipmentPackagesList } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const shipment = {
  id: "SHIP-01",
  currency: "USD",
  packages: [
    { id: 1, packageNumber: "BOX 1 / 2", weight: "18.5 kg", dimensions: "40 x 30 x 25 cm", itemsCount: 12 },
    { id: 2, packageNumber: "BOX 2 / 2", weight: "16.8 kg", dimensions: "40 x 30 x 25 cm", itemsCount: 12 },
  ],
};

export default function ShipmentPackagesListExample() {
  return (
    <div style={{ maxWidth: 540 }}>
      <ShipmentPackagesList shipment={shipment as any} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 540 }}>
        <ShipmentPackagesList
          shipment={{
            id: "SHIP-01",
            currency: "USD",
            packages: [
              { id: 1, packageNumber: "BOX 1 / 2", weight: "18.5 kg", dimensions: "40 x 30 x 25 cm", itemsCount: 12 },
              { id: 2, packageNumber: "BOX 2 / 2", weight: "16.8 kg", dimensions: "40 x 30 x 25 cm", itemsCount: 12 },
            ],
          } as any}
        />
      </div>
    ),
  },
];

const billingCountries: Array<{ code: CountryCode; name: string; flag: string }> = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
];

const paymentCardBrands: Array<{ value: CardBrand; label: string }> = [
  { value: "VISA", label: "Visa" },
  { value: "MASTERCARD", label: "Mastercard" },
  { value: "AMEX", label: "American Express" },
  { value: "DISCOVER", label: "Discover" },
  { value: "DINERS_CLUB", label: "Diners Club" },
  { value: "JCB", label: "JCB" },
  { value: "UNIONPAY", label: "UnionPay" },
  { value: "MAESTRO", label: "Maestro" },
  { value: "OTHER", label: "Other" },
];

type EditablePaymentCard = StorefrontSavedPaymentMethodCardData & {
  savedPaymentMethodId: number | string;
};

type BillingAddressDraft = StorefrontSavedPaymentMethodBillingAddress;

function SavedPaymentMethodsDemo(): JSX.Element {
  const [methods, setMethods] = useState<EditablePaymentCard[]>(sampleSavedCards);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [cardholderName, setCardholderName] = useState("");
  const [cardBrand, setCardBrand] = useState<CardBrand>("VISA");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryMonth, setExpiryMonth] = useState("");
  const [expiryYear, setExpiryYear] = useState("");
  const [cardNumberError, setCardNumberError] = useState("");
  const [expiryError, setExpiryError] = useState("");
  const [billingAddress, setBillingAddress] = useState<BillingAddressDraft>({});
  const editingMethod = methods.find((method) => method.savedPaymentMethodId === editingId);

  const openEditor = (method: EditablePaymentCard): void => {
    setEditingId(method.savedPaymentMethodId);
    setCardholderName(method.cardholderName ?? "");
    const selectedBrand = method.cardBrand?.toUpperCase();
    setCardBrand(paymentCardBrands.some((option) => option.value === selectedBrand)
      ? selectedBrand as CardBrand
      : "OTHER");
    setCardNumber(method.cardNumber ?? "");
    setExpiryMonth(method.expiryMonth == null ? "" : String(method.expiryMonth).padStart(2, "0"));
    setExpiryYear(method.expiryYear == null ? "" : String(method.expiryYear));
    setCardNumberError("");
    setExpiryError("");
    setBillingAddress({
      ...method.billingAddress,
      name: method.billingAddress?.name ?? method.cardholderName ?? "",
    });
  };

  const closeEditor = (): void => setEditingId(null);

  const savePaymentMethod = (): void => {
    if (editingId == null) return;
    const digits = cardNumber.replace(/\D/g, "");
    if (!passesLuhn(digits)) {
      setCardNumberError("Enter a valid card number.");
      return;
    }
    const month = Number(expiryMonth);
    const year = Number(expiryYear);
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year)
      || year < currentYear || (year === currentYear && month < currentMonth)) {
      setExpiryError("Enter a valid, unexpired month and year.");
      return;
    }
    setMethods((current) => current.map((method) => (
      method.savedPaymentMethodId === editingId
        ? {
          ...method,
          cardholderName,
          cardBrand: cardBrand.toLowerCase(),
          cardNumber: digits,
          last4: digits.slice(-4),
          expiryMonth: month,
          expiryYear: year,
          billingAddress,
        }
        : method
    )));
    closeEditor();
  };

  const updateAddress = <K extends keyof BillingAddressDraft>(
    field: K,
    value: BillingAddressDraft[K],
  ): void => {
    setBillingAddress((current) => ({ ...current, [field]: value }));
  };

  return (
    <>
      <StorefrontSavedPaymentMethodCard
        methods={methods}
        onEdit={(method) => {
          const selectedMethod = methods.find((saved) => (
            saved.savedPaymentMethodId === method.savedPaymentMethodId
          ));
          if (selectedMethod) openEditor(selectedMethod);
        }}
        onMakeDefault={(method) => setMethods((current) => current.map((saved) => ({
          ...saved,
          isDefault: saved.savedPaymentMethodId === method.savedPaymentMethodId,
        })))}
        onRemove={(method) => setMethods((current) => current.filter((saved) => (
          saved.savedPaymentMethodId !== method.savedPaymentMethodId
        )))}
      />
      {methods.length === 0 && (
        <div className="saved-payment-method-empty">
          <strong>No saved payment methods</strong>
          <span>Your saved cards will appear here.</span>
        </div>
      )}

      <OpsModal
        open={Boolean(editingMethod)}
        onClose={closeEditor}
        title="Edit saved card"
        subtitle={`Update card and billing details for ${editingMethod?.cardBrand?.toUpperCase() ?? "card"} ending in ${editingMethod?.last4 ?? "••••"}.`}
        maxWidth="sm"
        fullWidth
      >
        <OpsModalContent dividers>
          <div className="saved-payment-method-form">
            <div className="saved-payment-method-form__section">Card details</div>
            <SelectInput
              label="Card network"
              required
              value={cardBrand}
              onChange={(event) => setCardBrand(event.target.value as CardBrand)}
              options={paymentCardBrands.map((option) => ({ value: option.value, label: option.label }))}
              variant="outlined"
            />
            <TextFieldInput
              label="Full card number"
              required
              value={formatCardNumber(cardNumber, cardBrand)}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, cardBrand === "AMEX" ? 15 : 19);
                setCardNumber(digits);
                setCardNumberError("");
                const detectedBrand = detectCardBrand(digits);
                if (digits && detectedBrand !== "OTHER") setCardBrand(detectedBrand);
              }}
              variant="outlined"
              inputProps={{ inputMode: "numeric", autoComplete: "cc-number", maxLength: 23 }}
              className="saved-payment-method-form__wide"
              error={Boolean(cardNumberError)}
              helperText={cardNumberError}
            />
            <TextFieldInput
              label="Cardholder name"
              required
              value={cardholderName}
              onChange={(event) => setCardholderName(event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="Expiry month"
              required
              value={expiryMonth}
              onChange={(event) => {
                setExpiryMonth(event.target.value.replace(/\D/g, "").slice(0, 2));
                setExpiryError("");
              }}
              variant="outlined"
              inputProps={{ inputMode: "numeric", autoComplete: "cc-exp-month", maxLength: 2 }}
              error={Boolean(expiryError)}
              helperText={expiryError}
            />
            <TextFieldInput
              label="Expiry year (YYYY)"
              required
              value={expiryYear}
              onChange={(event) => {
                setExpiryYear(event.target.value.replace(/\D/g, "").slice(0, 4));
                setExpiryError("");
              }}
              variant="outlined"
              placeholder="YYYY"
              inputProps={{ inputMode: "numeric", autoComplete: "cc-exp-year", maxLength: 4 }}
            />
            <div className="saved-payment-method-form__section">Billing address</div>
            <TextFieldInput
              label="Billing name"
              required
              value={billingAddress.name ?? ""}
              onChange={(event) => updateAddress("name", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Billing email"
              required
              value={billingAddress.email ?? ""}
              onChange={(event) => updateAddress("email", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Company (optional)"
              value={billingAddress.company ?? ""}
              onChange={(event) => updateAddress("company", event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="Address line 1"
              required
              value={billingAddress.line1 ?? ""}
              onChange={(event) => updateAddress("line1", event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="Address line 2"
              value={billingAddress.line2 ?? ""}
              onChange={(event) => updateAddress("line2", event.target.value)}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
            <TextFieldInput
              label="City"
              required
              value={billingAddress.city ?? ""}
              onChange={(event) => updateAddress("city", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="State / province / region"
              value={billingAddress.region ?? ""}
              onChange={(event) => updateAddress("region", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Postal code"
              required
              value={billingAddress.postalCode ?? ""}
              onChange={(event) => updateAddress("postalCode", event.target.value)}
              variant="outlined"
            />
            <SelectInput
              label="Country"
              required
              value={billingAddress.country ?? "United States"}
              onChange={(event) => {
                const selectedCountry = billingCountries.find((country) => country.name === event.target.value);
                updateAddress("country", selectedCountry?.name ?? String(event.target.value));
                updateAddress("countryCode", selectedCountry?.code ?? "US");
              }}
              options={billingCountries.map((country) => ({
                value: country.name,
                label: `${country.flag} ${country.name}`,
              }))}
              variant="outlined"
            />
            <PhoneInput
              label="Billing phone"
              value={billingAddress.phone ?? ""}
              defaultCountry={(billingAddress.countryCode ?? "US") as CountryCode}
              onChange={(value) => {
                const phone = typeof value === "string" ? value : value?.target?.value ?? "";
                updateAddress("phone", phone);
              }}
              variant="outlined"
              className="saved-payment-method-form__wide"
            />
          </div>
        </OpsModalContent>
        <OpsModalActions>
          <AppButton
            variant="contained"
            fullWidth
            startIcon={<SaveOutlined />}
            onClick={savePaymentMethod}
            style={{ backgroundColor: "#087d70", color: "#ffffff", minHeight: 42, borderRadius: 9, fontWeight: 700 }}
          >
            Save card & billing details
          </AppButton>
        </OpsModalActions>
      </OpsModal>
    </>
  );
}

export const paymentMethodComponents: ComponentDoc[] = [
  {
    id: "storefront-saved-payment-method-card",
    name: "StorefrontSavedPaymentMethodCard",
    category: "Billing",
    description: "Saved payment wallet card with revealable demo card numbers, editable payment details, and international billing information.",
    tags: ["Wallet", "Saved Cards", "Billing Address", "Storefront"],
    props: [
      { name: "methods", type: "StorefrontSavedPaymentMethodCardData[]", required: false, description: "Array of saved methods; renders a responsive card for each entry." },
      { name: "method", type: "StorefrontSavedPaymentMethodCardData", required: false, description: "Saved card data, including cardholder, brand, expiry, optional demo number, and billing address." },
      { name: "card", type: "StorefrontSavedPaymentMethodCardData", required: false, description: "Alias for method; provide one saved payment method object." },
      { name: "onEdit", type: "(method) => void", required: false, description: "Opens the host application's editor with the selected card and billing details." },
      { name: "onMakeDefault", type: "(method) => void", required: false, description: "Marks the selected saved method as the default payment method." },
      { name: "onRemove / onDelete", type: "(method) => void", required: false, description: "Removes the selected method from the wallet." },
      { name: "busy", type: "boolean", required: false, default: "false", description: "Shows the pending state on the make-default action." },
      { name: "actionsDisabled", type: "boolean", required: false, default: "false", description: "Disables all card management actions." },
    ],
    code: `import { useState } from "react";
import {
  StorefrontSavedPaymentMethodCard,
  type StorefrontSavedPaymentMethodCardData,
} from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const initialMethods: StorefrontSavedPaymentMethodCardData[] = ${JSON.stringify(sampleSavedCards, null, 2)};

export function PaymentWallet({ openBillingEditor }) {
  const [methods, setMethods] = useState(initialMethods);

  return (
    <StorefrontSavedPaymentMethodCard
      methods={methods}
      onEdit={openBillingEditor}
      onMakeDefault={(selected) => setMethods((current) => current.map((method) => ({
        ...method,
        isDefault: method.savedPaymentMethodId === selected.savedPaymentMethodId,
      })))}
      onRemove={(selected) => setMethods((current) => current.filter((method) => (
        method.savedPaymentMethodId !== selected.savedPaymentMethodId
      )))}
    />
  );
}`,
    render: () => <SavedPaymentMethodsDemo />,
  },
];

export const orderCategory: FeatureGroup = {
  id: "Order",
  name: "Order & Fulfillment",
  icon: "order",
  badge: `${orderComponents.length + paymentMethodComponents.length} Cards`,
  description: "Order summaries, shipment fulfillment, storefront checkout, and saved payment methods with billing details.",
  components: [...orderComponents, ...paymentMethodComponents],
};
