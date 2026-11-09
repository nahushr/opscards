import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  PackageCard,
  PickupLocationCard,
  PickupLocationProductCard,
  InventoryLocationCard,
  ShipmentHeader,
  ShipmentPackagesList,
} from "@simplishelf/opscards";
import { samplePackage, sampleInventoryHub, samplePickupLocation } from "./data";

export const shippingComponents: ComponentDoc[] = [
  {
    id: "inventory-location-card",
    name: "InventoryLocationCard",
    category: "Shipping",
    description: "Warehouse stock point card tracking on-hand volume, safety restock levels, reorder alerts, and total facility asset valuation.",
    tags: ["Warehouse", "Inventory", "Restock"],
    props: [
      { name: "data", type: "InventoryLocationCardData", required: true, description: "Warehouse location with stock counts and restock timeline." },
      { name: "onClick", type: "(data: InventoryLocationCardData) => void", required: false, description: "Selection click handler." },
    ],
    code: `import React from "react";
import { InventoryLocationCard, type InventoryLocationCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const hub: InventoryLocationCardData = {
  id: "loc-toronto-west",
  name: "Toronto West Logistics Hub",
  code: "YYZ · WAREHOUSE 04",
  address: "88 Sterling Road, Building B",
  city: "Toronto",
  country: "Canada",
  onHand: 412,
  reorderPoint: 150,
  unitLabel: "units",
  restockDate: "2026-10-18T09:00:00-04:00",
  inventoryValue: 58940.0,
  currency: "USD",
  locale: "en-CA",
};

export default function InventoryLocationCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <InventoryLocationCard
        data={hub}
        onClick={(loc) => alert(\`Location: \${loc.name}\`)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <InventoryLocationCard
          data={sampleInventoryHub}
          onClick={(loc) => console.log("Selected location:", loc.name)}
        />
      </div>
    ),
  },
  {
    id: "package-card",
    name: "PackageCard",
    category: "Shipping",
    description: "Packaging container card specifying exact box dimensions, tare weight, capacity constraints, and unit rates.",
    tags: ["Cartons", "Dimensions", "Packaging"],
    props: [
      { name: "data", type: "PackageCardData", required: true, description: "Box specifications (dimensions, weight, item capacity, ECT rating)." },
      { name: "onClick", type: "(data: PackageCardData) => void", required: false, description: "Card click handler." },
    ],
    code: `import React from "react";
import { PackageCard, type PackageCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const pkg: PackageCardData = {
  id: "PKG-ECO-02",
  name: "Heavy-Duty Recycled Shipper",
  code: "BOX · MEDIUM · 32 ECT",
  quantity: 50,
  dimensions: { length: 36, width: 28, height: 18, unit: "cm" },
  weight: 0.55,
  weightUnit: "kg",
  capacity: 4,
  capacityUnit: "items",
  price: 32.5,
  currency: "USD",
  featured: true,
};

export default function PackageCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <PackageCard
        data={pkg}
        onClick={(p) => alert(\`Selected package: \${p.name}\`)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <PackageCard
          data={samplePackage}
          onClick={(p) => console.log("Selected package:", p.name)}
        />
      </div>
    ),
  },
  {
    id: "pickup-location-card",
    name: "PickupLocationCard",
    category: "Shipping",
    description: "Storefront and B2B customer depot pickup point selector with business hours and address.",
    tags: ["BOPIS", "Curbside", "Depots"],
    props: [
      { name: "location", type: "any", required: true, description: "Depot address, working hours, and phone contact." },
      { name: "onSelect", type: "() => void", required: false, description: "Selection toggle callback." },
    ],
    code: `import React from "react";
import { PickupLocationCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const location = {
  id: "pickup-chi-01",
  name: "Chicago Central Hub",
  address: "1400 Logistics Way, Joliet, IL 60431",
  hours: "Mon - Fri: 8:00 AM - 6:00 PM",
  phone: "+1 (312) 555-0199",
  isDefault: true,
};

export default function PickupLocationCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <PickupLocationCard
        location={location}
        onSelect={() => alert("Location selected")}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <PickupLocationCard
          location={samplePickupLocation}
          onSelect={() => alert("Location selected")}
        />
      </div>
    ),
  },
  {
    id: "pickup-location-product-card",
    name: "PickupLocationProductCard",
    category: "Shipping",
    description: "Depot stock card linking a specific warehouse or pickup point to real-time available inventory counts.",
    tags: ["Depot Stock", "Cross-Docking"],
    props: [
      { name: "product", type: "any", required: true, description: "Product record with local depot inventory count." },
      { name: "locationName", type: "string", required: false, description: "Depot name label." },
    ],
    code: `import React from "react";
import { PickupLocationProductCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product = {
  id: 101,
  title: "Thermal Shell Heavyweight Parka",
  sku: "ARC-TS-089-BLK",
  stockAtLocation: 42,
  price: 245.0,
  currency: "USD",
};

export default function PickupLocationProductCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <PickupLocationProductCard
        product={product}
        locationName="Chicago Central Hub"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <PickupLocationProductCard
          product={{
            id: 101,
            title: "Thermal Shell Heavyweight Parka",
            sku: "ARC-TS-089-BLK",
            stockAtLocation: 42,
            price: 245.0,
            currency: "USD",
          }}
          locationName="Chicago Central Hub"
        />
      </div>
    ),
  },
  {
    id: "shipment-header",
    name: "ShipmentHeader",
    category: "Shipping",
    description: "Shipment banner card presenting dispatch origin, target arrival dates, status badges, and courier summary.",
    tags: ["Dispatch", "Header", "Shipment Status"],
    props: [
      { name: "shipment", type: "any", required: true, description: "Shipment record with carrier, tracking, and routes." },
      { name: "isExpanded", type: "boolean", required: false, default: "false", description: "Accordion open state." },
      { name: "onToggle", type: "() => void", required: false, description: "Toggle expand callback." },
    ],
    code: `import React, { useState } from "react";
import { ShipmentHeader } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ShipmentHeaderExample() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{ maxWidth: 540 }}>
      <ShipmentHeader
        shipment={{
          id: "SHIP-01",
          carrierName: "FedEx Freight Priority",
          trackingNumber: "FX-9918230912",
          status: "In Transit",
          origin: "Chicago Depot #2",
          destination: "Toronto Logistics Terminal",
          rate: 260.0,
          currency: "USD",
        } as any}
        isExpanded={expanded}
        onToggle={() => setExpanded(!expanded)}
      />
    </div>
  );
}`,
    render: function RenderShipmentHeader() {
      const [expanded, setExpanded] = useState(false);
      return (
        <div style={{ maxWidth: 540 }}>
          <ShipmentHeader
            shipment={{
              id: "SHIP-01",
              carrierName: "FedEx Freight Priority",
              trackingNumber: "FX-9918230912",
              status: "In Transit",
              origin: "Chicago Depot #2",
              destination: "Toronto Logistics Terminal",
              rate: 260.0,
              currency: "USD",
            } as any}
            isExpanded={expanded}
            onToggle={() => setExpanded(!expanded)}
          />
        </div>
      );
    },
  },
  {
    id: "shipment-packages-list",
    name: "ShipmentPackagesList",
    category: "Shipping",
    description: "Expanded package parcel list displaying box numbers, individual weight tags, and assigned items.",
    tags: ["Parcels", "Packing List", "Logistics"],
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

export const shippingCategory: FeatureGroup = {
  id: "Shipping",
  name: "Shipping & Logistics",
  icon: "truck",
  badge: "6 Cards",
  description: "Warehouse inventory locations, packaging cartons, depot pickup points, and multi-package freight lists.",
  components: shippingComponents,
};
