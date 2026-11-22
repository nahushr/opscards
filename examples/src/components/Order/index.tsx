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
  AvailableCouriersCardProps,
  FulfillmentShipmentCardProps,
  AvailableCouriersCardLabels,
  FulfillmentShipmentCardLabels,
  FulfillmentCenterDetailsCardLabels,
  CustomShipmentAllocationCardProps,
  CustomShipmentAllocationRequest,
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
  AvailableCouriersCard,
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
  sampleOrderSummaryLabels,
  sampleStorefrontOrderSummaryLabels,
  sampleShipmentPlans,
  sampleSavedCards,
  sampleSavedPaymentMethodLabels,
  sampleGridPurchaseOrder,
  sample500PickupLocations,
  sampleCustomAllocationProducts,
  sampleAllocationPackageLabels,
  sampleCustomShipmentAllocationLabels,
} from "./data";
import { sampleFulfillmentCenterDetailsCardLabels, sampleProductAllocationQueueLabels, sampleProductImageGalleryLabels } from "../Products/data";

const sampleAvailableCourierLabels: AvailableCouriersCardLabels = {
  title: "Available couriers",
  sectionAriaLabel: "Available courier rates",
  couriersAvailableTemplate: "{count} couriers available",
  savedRatesLegend: "Saved courier rates",
  chooseCarrierLegend: "Choose a shipping carrier option",
  courierOptionAriaTemplate: "{name} {service}, {rate}",
  lowestPrice: "Lowest price",
  showFewerServices: "Show fewer services",
  showAllServicesTemplate: "Show all {count} services",
  loadingMessage: "Fetching rates from carriers…",
  emptyMessage: "No courier options are available for this pickup location and destination.",
  transitEstimate: "Transit estimate",
  estimatedDelivery: "Estimated delivery",
  notProvided: "Not provided",
  carrierEstimateTemplate: "Carrier estimate: {estimate}",
  deliveryEstimateUnavailable: "Delivery estimate unavailable",
  daySingularTemplate: "{count} day",
  dayPluralTemplate: "{count} days",
  dayRangeTemplate: "{range} days",
  detailsSummary: "Courier details & full metadata",
  metadataTabsAriaLabel: "Courier details",
  overviewTab: "Overview",
  rawMetadataTab: "Raw metadata",
  noMetadata: "No provider metadata was returned.",
  missingValue: "—",
  booleanTrue: "Yes",
  booleanFalse: "No",
  metadata: {
    carrier: "Carrier",
    service: "Service",
    rate: "Rate",
    providerRateId: "Provider rate ID",
    transitEstimate: "Transit estimate",
    estimatedDelivery: "Estimated delivery",
    chargeableWeight: "Chargeable weight",
    weightUnit: "kg",
    serviceMode: "Service mode",
    surface: "Surface",
    air: "Air",
    zone: "Zone",
    rating: "Rating",
    deliveryPerformance: "Delivery performance",
    pickupPerformance: "Pickup performance",
    tracking: "Tracking",
    proofOfDelivery: "Proof of delivery",
  },
};

const sampleFulfillmentShipmentLabels: FulfillmentShipmentCardLabels = {
  combinedShipmentTotalAriaLabel: "Combined shipment total",
  shipmentOverview: "Shipment overview",
  shipmentSummaryTemplate: "{shipmentCount} {shipmentLabel} · {packageCount} {packageLabel} · {unitCount} {unitLabel}",
  shipmentSingular: "shipment",
  shipmentPlural: "shipments",
  packageSingular: "package",
  packagePlural: "packages",
  unitSingular: "unit",
  unitPlural: "units",
  allShipmentsTotal: "All shipments total",
  pendingCourierSelection: "Pending courier selection",
  packagingRateSummaryTemplate: "{amount} packaging · {selectedCount} of {shipmentCount} shipping rates selected",
  noShipments: "No shipments are available.",
  shipmentTitleTemplate: "Shipment {number}",
  pickupLocationFallback: "Pickup location",
  reviewPackagesAndChooseCourier: "Review packages and choose a courier",
  arrivesTemplate: "Arrives {date}",
  summarySeparator: " · ",
  weightUnit: "kg",
  dimensionUnit: "cm",
  shipmentOriginAriaLabel: "Shipment origin",
  shipsFrom: "Ships from",
  contactDetails: "Contact details",
  phoneFlagTemplate: "{countryCode} flag",
  packagesAndContentsAriaLabel: "Packages and contents",
  packagesAndContents: "Packages & contents",
  noPackageAllocation: "No package allocation was returned for this shipment.",
  boxSingular: "box",
  boxPlural: "boxes",
  dimensions: "Dimensions",
  weightLimit: "Weight limit",
  packedWeight: "Packed weight",
  packaging: "Packaging",
  productHeader: "Product",
  variantHeader: "Variant",
  quantityHeader: "Qty",
  productIdTemplate: "Product {id}",
  defaultVariant: "Default",
  packageContentsUnavailable: "Package contents are unavailable.",
  allocationSummaryTemplate: "{unitCount} {unitLabel} allocated across {packageCount} {packageLabel}",
  shipping: "Shipping",
  selectCarrier: "Select carrier",
  shipmentTotal: "Shipment total",
  pendingShipmentTotal: "Pending",
  costNote: "Shipment total includes packaging and shipping. Product prices and tax are shown in the order summary.",
  pickupAddressUnavailable: "Pickup address unavailable",
  courierLabels: sampleAvailableCourierLabels,
};

const sampleAvailableCouriersProps: Omit<AvailableCouriersCardProps<FulfillmentCourier>, "selectedCourier" | "onSelectCourier"> = {
  card: true,
  couriers: sampleShipmentPlans[0].availableCouriers,
  defaultSelectedCourier: sampleShipmentPlans[0].availableCouriers[0],
  currency: "USD",
  labels: sampleAvailableCourierLabels,
};

const sampleFulfillmentShipmentProps: Omit<FulfillmentShipmentCardProps<FulfillmentCourier>, "selectedCourier" | "selectedCouriers" | "onSelectCourier"> = {
  shipments: sampleShipmentPlans as FulfillmentShipment[],
  currency: "USD",
  labels: sampleFulfillmentShipmentLabels,
};

const sampleFulfillmentSelectedCouriers: Array<FulfillmentCourier | undefined> = sampleShipmentPlans.map((shipment, index) =>
  shipment.availableCouriers[index === 1 ? 1 : 0],
);

const sampleFulfillmentShipmentExampleProps: Omit<FulfillmentShipmentCardProps<FulfillmentCourier>, "onSelectCourier"> = {
  ...sampleFulfillmentShipmentProps,
  selectedCouriers: sampleFulfillmentSelectedCouriers,
};

function OrderSummaryCardPreview(): JSX.Element {
  const [shippingCalculated, setShippingCalculated] = useState(false);
  const lines = sampleOrderLines.map((line) => {
    if (line.id !== "packaging" && line.id !== "shipping") return line;
    return { ...line, value: shippingCalculated ? line.value : "Pending", pending: !shippingCalculated };
  });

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
      length: 72,
      breadth: 48,
      height: 40,
      maxWeight: 35,
      images: [
        { url: "/products/packing-kit.svg", label: "Insulated shipping carton - Exterior & seal" },
        { url: "/products/quilted-jacket.jpg", label: "Insulated shipping carton - Foam insulation layer" },
        { url: "/products/field-jacket.svg", label: "Insulated shipping carton - 72×48×40 cm specs" },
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

const allocationPreviewRegionSeeds = sample500PickupLocations.slice(0, 20).map(location => ({
  city: location.address?.city ?? "",
  state: location.address?.state ?? "",
  country: location.address?.country ?? "US",
  zipPrefix: location.address?.postalCode?.slice(0, 3) ?? "000",
  prefix: location.addressNickName?.replace(/ #\d+$/, "") ?? "Regional Logistics Hub",
}));

const allocationPreviewProducts: CustomAllocationProduct[] = Array.from({ length: 20 }, (_, index) => {
  const base = sampleCustomAllocationProducts[index % sampleCustomAllocationProducts.length];
  const sku = `${base.variant?.sku ?? base.product.sku ?? "SKU"}-${index + 1}`;
  const [size, color] = base.variant?.sizeLabel?.split(" / ") ?? [];
  const id = 10000 + index;
  const quantity = 2 + index % 7;
  const primary = 701 + index % 7;
  const secondary = 701 + (index + 1) % 7;
  const tertiary = 701 + (index + 2) % 7;
  return {
    ...base,
    lineId: `line-${index + 1}`,
    lengthCm: base.lengthCm ?? (16 + index % 8),
    breadthCm: base.breadthCm ?? (12 + index % 4),
    heightCm: base.heightCm ?? (4 + index % 3),
    allocatedQuantity: quantity, productVariantId: id,
    product: { ...base.product, productId: id, sku },
    variant: { ...base.variant, productVariantId: id, sku, sizeLabel: size, colorLabel: color ?? "Black", color: "#36423b" },
    pickupLocationQuantities: {
      [primary]: quantity + 25,
      [secondary]: quantity + 20,
      [tertiary]: quantity + 15,
    },
  };
});

const allocationPreviewPackages: CustomAllocationPackageOption[] = [
  ...sampleCustomPackageOptions.map(option => ({
    ...option,
    availableQuantity: 500,
    maxUnitsPerBox: option.packageInfo.packageId === 36 ? 8 : 24,
  })),
  ...allocationPreviewLocations.slice(0, 20).flatMap(location =>
    sampleCustomPackageOptions.map(option => ({
      ...option,
      pickupLocationId: location.pickupLocationId,
      availableQuantity: 200,
      maxUnitsPerBox: option.packageInfo.packageId === 36 ? 8 : 24,
    })),
  ),
];

const allocationPreviewProps: Omit<CustomShipmentAllocationCardProps, "onGetCarriers" | "onSelectCourier"> = {
  shipmentId: "SO-701",
  pickupLocations: allocationPreviewLocations,
  products: allocationPreviewProducts,
  packageOptions: allocationPreviewPackages,
  labels: sampleCustomShipmentAllocationLabels,
  productQueueLabels: sampleProductAllocationQueueLabels,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  packageAllocationLabels: sampleAllocationPackageLabels,
  fulfillmentCenterLabels: sampleFulfillmentCenterDetailsCardLabels,
  fulfillmentShipmentLabels: sampleFulfillmentShipmentLabels,
  deliveryAddress: { city: "Chicago", state: "IL", postalCode: "60605", country: "US", latitude: 41.87, longitude: -87.62 },
  currency: "USD",
  initialSelectedProductId: 101,
};

const getAllocationPreviewCarriers = async (
  request: CustomShipmentAllocationRequest,
): Promise<FulfillmentCourier[]> => {
  const weight = request.totalWeightKgs;
  return [
    {
      courierCompanyId: 1, providerRateId: "fedex-freight", courierName: "FedEx Freight Priority",
      courierType: "Freight", providerImage: "/carriers/fedex.svg",
      rate: Number((180 + weight * 2.5).toFixed(2)), estimatedDeliveryDays: "2–3",
      edd: "2026-11-14T12:00:00", rating: 4.9, deliveryPerformance: 98.4,
      cutoffTime: "17:00 EST", podAvailable: "Digital signature on delivery",
      realtimeTracking: "Live GPS updates enabled",
    },
    {
      courierCompanyId: 2, providerRateId: "ups-ground-freight", courierName: "UPS Ground Freight",
      courierType: "Ground", providerImage: "/carriers/ups.svg",
      rate: Number((195 + weight * 2.8).toFixed(2)), estimatedDeliveryDays: "3–4",
      edd: "2026-11-15T12:00:00", rating: 4.8, deliveryPerformance: 97.2,
      cutoffTime: "16:30 EST", podAvailable: "Photo proof on delivery",
      realtimeTracking: "Milestone & checkpoint tracking",
    },
    {
      courierCompanyId: 3, providerRateId: "dhl-express-freight", courierName: "DHL Express Freight",
      courierType: "Express", providerImage: "/carriers/dhl.svg",
      rate: Number((220 + weight * 3.1).toFixed(2)), estimatedDeliveryDays: "1–2",
      edd: "2026-11-13T12:00:00", rating: 4.95, deliveryPerformance: 99.1,
      cutoffTime: "18:00 EST", podAvailable: "Direct courier handover",
      realtimeTracking: "Realtime telematics & temperature monitoring",
    },
  ];
};

function CustomShipmentAllocationCardPreview(): JSX.Element {

  return (
    <div style={{ width: "100%" }}>
      <CustomShipmentAllocationCard
        {...allocationPreviewProps}
        onGetCarriers={getAllocationPreviewCarriers}
        onSelectCourier={() => undefined}
      />
    </div>
  );
}

function AvailableCouriersCardPreview(): JSX.Element {
  return (
    <div style={{ width: "100%", maxWidth: 640 }}>
      <AvailableCouriersCard {...sampleAvailableCouriersProps} />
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
      { name: "labels", type: "OrderSummaryCardLabels", required: true, description: "Caller-owned labels for the cost breakdown heading, count nouns, and savings prefix." },
      { name: "lines", type: "OrderSummaryLine[]", required: true, description: "Array of financial line items (label, value, isDiscount, hint)." },
      { name: "total", type: "ReactNode", required: true, description: "Formatted grand total amount." },
      { name: "title / description / totalLabel", type: "ReactNode", required: false, description: "Optional heading, description, and total label supplied by the host." },
      { name: "ariaLabel", type: "string", required: false, description: "Accessible name override; defaults to the string title when one is provided." },
      { name: "itemCount", type: "number", required: false, description: "Total quantity count displayed in header." },
      { name: "currency", type: "string", required: false, description: "Currency symbol or code displayed next to the supplied total." },
      { name: "savings", type: "ReactNode", required: false, description: "Highlighted savings callout pill." },
      { name: "action", type: "ReactNode", required: false, description: "Host-owned action below the total, such as a Calculate shipping button." },
    ],
    code: `import React from "react";
import { useState } from "react";
import { OrderSummaryCard, PolyFormActionButton, type OrderSummaryCardLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const labels: OrderSummaryCardLabels = ${JSON.stringify(sampleOrderSummaryLabels, null, 2)};
const initialLines = ${JSON.stringify(sampleOrderLines, null, 2)};

export default function OrderSummaryCardExample({ onCalculateShipping = () => undefined }) {
  const [shippingCalculated, setShippingCalculated] = useState(false);
  const lines = initialLines.map((line) => line.id === "packaging" || line.id === "shipping"
    ? { ...line, value: shippingCalculated ? line.value : "Pending", pending: !shippingCalculated }
    : line);
  return (
    <div style={{ width: "100%" }}>
      <OrderSummaryCard
        labels={labels}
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
        action={<PolyFormActionButton appearance="teal" fullWidth disabled={shippingCalculated} onClick={() => { setShippingCalculated(true); onCalculateShipping(); }}>{shippingCalculated ? "Shipping calculated" : "Calculate shipping"}<span aria-hidden="true">&nbsp; →</span></PolyFormActionButton>}
        actionDetail={shippingCalculated ? "Packaging and shipping rates are included." : "Add delivery details to finalize your total."}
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
      { name: "shipment", type: "FulfillmentShipment | FulfillmentShipment[]", required: false, description: "Single or multiple shipment records. Supply exactly one of shipment or shipments." },
      { name: "shipments", type: "FulfillmentShipment[]", required: false, description: "Shipment packages and pickup locations to render together. Supply exactly one of shipment or shipments." },
      { name: "labels", type: "FulfillmentShipmentCardLabels", required: true, description: "All visible, accessible, and summary copy for shipment headings, packages, product columns, measurements, contact details, missing data, cost totals, and nested courier-rate controls." },
      { name: "selectedCourier", type: "FulfillmentCourier", required: false, description: "Selected courier for the single-shipment form." },
      { name: "selectedCouriers", type: "Array<FulfillmentCourier | undefined>", required: false, description: "Selected courier for each shipment, in the same order as shipments." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier, shipmentIndex: number) => void", required: true, description: "Required selection handler with the shipment's zero-based array index. For read-only rendering, provide a no-op callback and set readOnly." },
      { name: "currency", type: "string", required: true, description: "Currency used for each shipment and the combined total." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Shows the nested courier-rate loading state." },
      { name: "readOnly", type: "boolean", required: false, default: "false", description: "Disables changing courier selections." },
      { name: "defaultExpanded", type: "boolean", required: false, description: "Controls which shipment disclosures start open; the first shipment is open by default." },
      { name: "index", type: "number", required: false, default: "0", description: "Shipment number offset for the single-shipment form." },
    ],
    code: (() => {
      const props = JSON.stringify(sampleFulfillmentShipmentExampleProps, null, 2);
      return `import { useState } from "react";
import { FulfillmentShipmentCard, type FulfillmentCourier, type FulfillmentShipmentCardProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: Omit<FulfillmentShipmentCardProps<FulfillmentCourier>, "onSelectCourier"> = ${props};

export default function FulfillmentShipmentCardExample() {
  const [selectedCouriers, setSelectedCouriers] = useState(props.selectedCouriers ?? []);
  return (
    <div style={{ width: "100%" }}>
      <FulfillmentShipmentCard
        {...props}
        selectedCouriers={selectedCouriers}
        onSelectCourier={(courier, shipmentIndex) => setSelectedCouriers((current) =>
          (current ?? []).map((selected, index) => index === shipmentIndex ? courier : selected)
        )}
      />
    </div>
  );
}`;
    })(),
    render: function RenderFulfillmentShipmentCard() {
      const [selectedCouriers, setSelectedCouriers] = useState(sampleFulfillmentShipmentExampleProps.selectedCouriers ?? []);
      return (
        <div style={{ width: "100%" }}>
          <FulfillmentShipmentCard
            {...sampleFulfillmentShipmentExampleProps}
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
      { name: "availableCouriers", type: "FulfillmentCourier[]", required: false, description: "Alias for couriers. Supply one of these arrays." },
      { name: "labels", type: "AvailableCouriersCardLabels", required: true, description: "All visible, accessible, metadata, empty/loading, transit, and rate labels. No UI wording is supplied by the component." },
      { name: "selectedCourier", type: "FulfillmentCourier", required: false, description: "Currently chosen carrier option." },
      { name: "defaultSelectedCourier", type: "FulfillmentCourier", required: false, description: "Initial selection when the component manages selection internally." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier) => void", required: false, description: "Callback fired when a user selects a carrier." },
      { name: "name", type: "string", required: false, description: "Radio group name. When omitted, a stable unique form name is generated." },
      { name: "currency", type: "string", required: false, description: "ISO 4217 currency code. When omitted, rates are localized as plain numbers." },
      { name: "card", type: "boolean", required: false, default: "false", description: "When true, wraps in an OpsCard surface with borders, padding, and subtle elevation." },
      { name: "title", type: "ReactNode", required: false, description: "Optional heading override; defaults to labels.title. Set to null or false to hide." },
      { name: "subtitle", type: "ReactNode", required: false, description: "Optional caller-supplied context beneath the heading." },
      { name: "footer", type: "ReactNode", required: false, description: "Optional caller-supplied footer actions." },
      { name: "titleComponent", type: "h1 | h2 | h3 | h4 | h5 | h6 | p", required: false, default: "h4", description: "Semantic heading element used for the title." },
      { name: "showCount", type: "boolean", required: false, default: "true", description: "Displays the available courier count beside the title." },
      { name: "showDeliveryEstimate", type: "boolean", required: false, default: "true", description: "Whether to display the transit time and estimated delivery summary card." },
      { name: "showMetadata", type: "boolean", required: false, default: "true", description: "Whether to display the expandable details and raw JSON metadata accordion." },
      { name: "readOnly", type: "boolean", required: false, default: "false", description: "Disables radio selections." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Shows loading text while rates are being fetched." },
      { name: "loadingMessage", type: "ReactNode", required: false, description: "Loading copy override. Defaults to labels.loadingMessage." },
      { name: "error", type: "ReactNode", required: false, description: "Displays an error message if carrier rate retrieval failed." },
      { name: "emptyMessage", type: "ReactNode", required: false, description: "Empty-state copy override. Defaults to labels.emptyMessage." },
      { name: "initialVisibleCount", type: "number | null", required: false, default: "3", description: "Number of rates initially shown; use zero or null to show every rate." },
      { name: "sortByRate", type: "boolean", required: false, default: "true", description: "Sorts valid rates from lowest to highest before rendering." },
      { name: "expectedDelivery", type: "string", required: false, description: "Optional formatted delivery date override." },
      { name: "variant", type: "embedded | card", required: false, default: "embedded", description: "Surface style; card is equivalent to enabling the card prop." },
      { name: "className", type: "string", required: false, description: "Additional root CSS class." },
      { name: "style", type: "CSSProperties", required: false, description: "Inline root style overrides." },
      { name: "dataTestId", type: "string", required: false, description: "Root test identifier." },
    ],
    code: (() => {
      const props = JSON.stringify(sampleAvailableCouriersProps, null, 2);
      return `import React from "react";
import { AvailableCouriersCard, type AvailableCouriersCardProps, type FulfillmentCourier } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: Omit<AvailableCouriersCardProps<FulfillmentCourier>, "onSelectCourier"> = ${props};

export default function AvailableCouriersExample() {
  return <div style={{ width: "100%", maxWidth: 640 }}><AvailableCouriersCard {...props} /></div>;
}`;
    })(),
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
      { name: "labels", type: "CustomShipmentAllocationLabels", required: true, description: "Required caller-owned copy for every allocator action, status, accessibility label, fit reason, placement error, summary, and announcement. Supplies fitReasonTemplates keyed by PackageFitReason.code and placementErrorMessages keyed by AllocationPlacementErrorCode; interpolation tokens are the fields on each reason code plus weightUnit and dimensionUnit." },
      { name: "productQueueLabels", type: "ProductAllocationQueueLabels", required: true, description: "All visible and accessible display copy used by the product queue." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Complete image fallback, thumbnail, modal, and accessible copy used by product rows." },
      { name: "packageAllocationLabels", type: "ProductPackageAllocationLabels", required: true, description: "Required visible and accessible copy passed to the allocated package contents list." },
      { name: "fulfillmentCenterLabels", type: "FulfillmentCenterDetailsCardLabels", required: true, description: "Caller-provided labels, fallback text, distance wording, and phone-formatting region for pickup location details." },
      { name: "fulfillmentShipmentLabels", type: "FulfillmentShipmentCardLabels", required: true, description: "Complete visible and accessible copy for the shipment and courier review shown after rates are quoted." },
      { name: "deliveryAddress", type: "AddressPoint | string", required: false, description: "Destination used for proximity ranking. Supply coordinates when available." },
      { name: "autoSuggest", type: "boolean", required: false, default: "false", description: "Prepare a shipment draft automatically, or start from an empty plan." },
      { name: "onGetCarriers", type: "(request: CustomShipmentAllocationRequest) => Promise<FulfillmentCourier[]>", required: false, description: "Gets rates for the actual boxes, contents, and weights of one shipment. The card calls this in a batch across origins." },
      { name: "onSelectCourier", type: "(courier: FulfillmentCourier, request: CustomShipmentAllocationRequest) => void", required: false, description: "Receives each default lowest valid rate and subsequent manual changes." },
      { name: "onAllocationChange", type: "(shipments: readonly CustomShipmentAllocationRequest[]) => void", required: false, description: "Receives the packed draft when a placement changes." },
    ],
    code: (() => {
      const locationSeeds = JSON.stringify(sample500PickupLocations, null, 2);
      const productSeeds = JSON.stringify(sampleCustomAllocationProducts, null, 2);
      const packageSeeds = JSON.stringify(sampleCustomPackageOptions, null, 2);
      const labels = JSON.stringify(sampleCustomShipmentAllocationLabels, null, 2);
      const productQueueLabels = JSON.stringify(sampleProductAllocationQueueLabels, null, 2);
      const imageGalleryLabels = JSON.stringify(sampleProductImageGalleryLabels, null, 2);
      const packageAllocationLabels = JSON.stringify(sampleAllocationPackageLabels, null, 2);
      const fulfillmentCenterLabels = JSON.stringify(sampleFulfillmentCenterDetailsCardLabels, null, 2);
      const fulfillmentShipmentLabels = JSON.stringify(sampleFulfillmentShipmentLabels, null, 2);
      return `import {
  CustomShipmentAllocationCard,
  type CustomShipmentAllocationRequest,
  type CustomAllocationPickupLocation,
  type CustomAllocationProduct,
  type CustomAllocationPackageOption,
  type FulfillmentCourier,
  type FulfillmentShipmentCardLabels,
  type FulfillmentCenterDetailsCardLabels,
  type ProductImageGalleryLabels,
} from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

// These seed records and expansion rules are shared with the live preview.
const locationSeeds: CustomAllocationPickupLocation[] = ${locationSeeds};
const pickupLocations: CustomAllocationPickupLocation[] = Array.from({ length: 1000 }, (_, index) => {
  const base = locationSeeds[index % locationSeeds.length]!;
  if (index >= 7) return {
    ...base,
    pickupLocationId: index + 701,
    addressNickName: index < 500 ? base.addressNickName : (base.address?.city ?? "Regional") + " Logistics Hub " + (index + 1),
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
  const [name, city, state, postalCode, latitude, longitude] = origins[index]!;
  return {
    pickupLocationId: index + 701,
    addressNickName: name,
    address: {
      streetAddress: (180 + index * 27) + " Logistics Way", streetAddress2: "Receiving bay " + (index + 1),
      city, state, postalCode, country: "US", latitude, longitude,
      nameOnAddress: "Receiving desk", phoneOnAddress: "+1 312 555 0140",
      emailOnAddress: "receiving+" + postalCode + "@example.com",
    },
  };
});
const productSeeds: CustomAllocationProduct[] = ${productSeeds};
const products: CustomAllocationProduct[] = Array.from({ length: 20 }, (_, index) => {
  const base = productSeeds[index % productSeeds.length]!;
  const sku = (base.variant?.sku ?? base.product.sku ?? "SKU") + "-" + (index + 1);
  const [size, color] = base.variant?.sizeLabel?.split(" / ") ?? [];
  const id = 10000 + index;
  const quantity = 2 + index % 7;
  const primary = 701 + index % 7;
  const secondary = 701 + (index + 1) % 7;
  const tertiary = 701 + (index + 2) % 7;
  return {
    ...base, lineId: "line-" + (index + 1),
    lengthCm: base.lengthCm ?? (16 + index % 8), breadthCm: base.breadthCm ?? (12 + index % 4),
    heightCm: base.heightCm ?? (4 + index % 3), allocatedQuantity: quantity, productVariantId: id,
    product: { ...base.product, productId: id, sku },
    variant: { ...base.variant, productVariantId: id, sku, sizeLabel: size, colorLabel: color ?? "Black", color: "#36423b" },
    pickupLocationQuantities: { [primary]: quantity + 25, [secondary]: quantity + 20, [tertiary]: quantity + 15 },
  };
});
const packageSeeds: CustomAllocationPackageOption[] = ${packageSeeds};
const packageOptions: CustomAllocationPackageOption[] = [
  ...packageSeeds.map(option => ({ ...option, availableQuantity: 500, maxUnitsPerBox: option.packageInfo.packageId === 36 ? 8 : 24 })),
  ...pickupLocations.slice(0, 20).flatMap(location =>
    packageSeeds.map(option => ({ ...option, pickupLocationId: location.pickupLocationId, availableQuantity: 200,
      maxUnitsPerBox: option.packageInfo.packageId === 36 ? 8 : 24 })),
  ),
];
const props = {
  shipmentId: "SO-701", pickupLocations, products, packageOptions,
  labels: ${labels},
  productQueueLabels: ${productQueueLabels},
  imageGalleryLabels: ${imageGalleryLabels} satisfies ProductImageGalleryLabels,
  packageAllocationLabels: ${packageAllocationLabels},
  fulfillmentCenterLabels: ${fulfillmentCenterLabels} satisfies FulfillmentCenterDetailsCardLabels,
  fulfillmentShipmentLabels: ${fulfillmentShipmentLabels} satisfies FulfillmentShipmentCardLabels,
  deliveryAddress: { city: "Chicago", state: "IL", postalCode: "60605", country: "US", latitude: 41.87, longitude: -87.62 },
  currency: "USD",
};

async function getCarriers(request: CustomShipmentAllocationRequest): Promise<FulfillmentCourier[]> {
  const weight = request.totalWeightKgs;
  return [
    { courierCompanyId: 1, providerRateId: "fedex-freight", courierName: "FedEx Freight Priority", courierType: "Freight", providerImage: "/carriers/fedex.svg", rate: Number((180 + weight * 2.5).toFixed(2)), estimatedDeliveryDays: "2–3", edd: "2026-11-14T12:00:00", rating: 4.9, deliveryPerformance: 98.4, cutoffTime: "17:00 EST", podAvailable: "Digital signature on delivery", realtimeTracking: "Live GPS updates enabled" },
    { courierCompanyId: 2, providerRateId: "ups-ground-freight", courierName: "UPS Ground Freight", courierType: "Ground", providerImage: "/carriers/ups.svg", rate: Number((195 + weight * 2.8).toFixed(2)), estimatedDeliveryDays: "3–4", edd: "2026-11-15T12:00:00", rating: 4.8, deliveryPerformance: 97.2, cutoffTime: "16:30 EST", podAvailable: "Photo proof on delivery", realtimeTracking: "Milestone & checkpoint tracking" },
    { courierCompanyId: 3, providerRateId: "dhl-express-freight", courierName: "DHL Express Freight", courierType: "Express", providerImage: "/carriers/dhl.svg", rate: Number((220 + weight * 3.1).toFixed(2)), estimatedDeliveryDays: "1–2", edd: "2026-11-13T12:00:00", rating: 4.95, deliveryPerformance: 99.1, cutoffTime: "18:00 EST", podAvailable: "Direct courier handover", realtimeTracking: "Realtime telematics & temperature monitoring" },
  ];
}

export default function CustomAllocationExample() {
  return <div style={{ width: "100%" }}><CustomShipmentAllocationCard {...props} onGetCarriers={getCarriers} onSelectCourier={() => undefined} /></div>;
}`;
    })(),
    render: () => <CustomShipmentAllocationCardPreview />,
  },
  {
    id: "storefront-order-summary",
    name: "StorefrontOrderSummary",
    category: "Order",
    description: "Storefront checkout order summary displaying lines, promo discounts, subtotal, taxes, shipping, and checkout CTA.",
    tags: ["Checkout", "Summary", "Storefront"],
    props: [
      { name: "labels", type: "StorefrontOrderSummaryLabels", required: true, description: "All visible summary, row, eyebrow, and total labels." },
      { name: "metrics", type: "Metrics", required: false, description: "Optional responsive layout context kept for storefront integrations." },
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

const labels = ${JSON.stringify(sampleStorefrontOrderSummaryLabels, null, 2)};

export default function StorefrontOrderSummaryExample() {
  return (
    <div style={{ width: "100%", maxWidth: 520 }}>
      <StorefrontOrderSummary
        labels={labels}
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
          labels={sampleStorefrontOrderSummaryLabels}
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
        labels={sampleSavedPaymentMethodLabels}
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
      { name: "labels", type: "StorefrontSavedPaymentMethodCardLabels", required: true, description: "All visible card, address, action, and accessible labels, including caller supplied card network names." },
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
  type StorefrontSavedPaymentMethodCardLabels,
} from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const initialMethods: StorefrontSavedPaymentMethodCardData[] = ${JSON.stringify(sampleSavedCards, null, 2)};
const labels: StorefrontSavedPaymentMethodCardLabels = ${JSON.stringify(sampleSavedPaymentMethodLabels, null, 2)};

export function PaymentWallet({ openBillingEditor }) {
  const [methods, setMethods] = useState(initialMethods);

  return (
    <StorefrontSavedPaymentMethodCard
      labels={labels}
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
