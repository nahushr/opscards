import type { PackageCardData, InventoryLocationCardData } from "@simplishelf/opscards";

export const samplePackage: PackageCardData = {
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
  locale: "en-US",
  featured: true,
};

export const sampleInventoryHub: InventoryLocationCardData = {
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

export const samplePickupLocation = {
  id: "pickup-chi-01",
  name: "Chicago Central Hub",
  address: "1400 Logistics Way, Joliet, IL 60431",
  hours: "Mon - Fri: 8:00 AM - 6:00 PM",
  phone: "+1 (312) 555-0199",
  isDefault: true,
};

