import React from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  PickupLocationCard,
  ShipmentPackagesList,
} from "@simplishelf/opscards";
import { samplePickupLocation } from "./data";

export const shippingComponents: ComponentDoc[] = [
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
  badge: `${shippingComponents.length} Cards`,
  description: "Packaging cartons, depot pickup points, and multi-package freight lists.",
  components: shippingComponents,
};
