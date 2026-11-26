import type { ViewPickupLocationData, ViewPickupLocationLabels } from "@simplishelf/opscards";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Tables/pickupLocationInventoryGridOptions";
import { sampleInventoryLocationCardLabels } from "./inventorylocationcard-data";

export const sampleViewPickupLocationData: ViewPickupLocationData = {
  pickupLocationId: 81,
  locationName: "Austin Distribution Center",
  facilityType: "Regional Fulfillment Hub",
  status: "Open",
  country: "United States",
  currency: "USD",
  shipRocketPickupLocationId: "SR-78701",
  shippoAddressId: "SHP-2026-TX",
  address: {
    nickname: "Primary Logistics Facility",
    streetAddress: "1400 Logistics Parkway",
    streetAddress2: "Receiving Dock Bays 12-18, Level 2",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
    nameOnAddress: "Elena Rostova",
    emailOnAddress: "elena.rostova@simplishelf.com",
    phoneOnAddress: "+1 (512) 555-0184",
  },
  contactName: "Elena Rostova",
  contactEmail: "elena.rostova@simplishelf.com",
  contactPhone: "+1 (512) 555-0184",
  inventory: {
    reorderPoint: 180,
    criticalStockLevel: 60,
    maxStockLevel: 420,
    restockDate: "2026-11-25T10:00:00-05:00",
    inventoryValue: 68400,
    packageReorderPoint: 100,
    packageCriticalStockLevel: 25,
    packageMaxStockLevel: 320,
    packageRestockDate: "2026-11-28T08:00:00-05:00",
    packageInventoryValue: 5320,
    ordersPendingPickup: 23,
    ordersInTransit: 64,
    returnsInTransit: 6,
    uniqueProductsCount: pickupLocationInventoryProductRows.length,
    uniquePackagesCount: pickupLocationInventoryPackageRows.length,
  },
  notes: "Standard receiving hours: Mon-Fri 06:00 - 18:00 CST. Inbound freight carriers must check in at Security Gate 4 with bill of lading and scheduled dock appointment. Temperature-controlled staging available at Bays 14-16.",
  products: [
    { sku: "ARC-MW-104-L-GRY-17", title: "Merino Wool Thermal Base Layer", brand: "Smartwool", category: "Apparel", variant: "Large · Heather Grey", quantity: 120, status: "In Stock" },
    { sku: "ARC-TP-35L-GRN-01", title: "All-Weather Technical Pack", brand: "Arc'teryx", category: "Gear", variant: "35L · Forest Green", quantity: 45, status: "In Stock" },
    { sku: "TNF-SH-MD-BLK-08", title: "Summit Series Hardshell Jacket", brand: "The North Face", category: "Outerwear", variant: "Medium · Black", quantity: 38, status: "In Stock" },
    { sku: "PAT-PF-XL-FOR-22", title: "Thermal Polar Fleece Pullover", brand: "Patagonia", category: "Fleece", variant: "XL · Deep Forest", quantity: 64, status: "In Stock" },
    { sku: "BD-HM-OS-WHT-05", title: "High-Altitude Climbing Helmet", brand: "Black Diamond", category: "Climbing", variant: "One Size · Matte White", quantity: 18, status: "Low Stock" },
  ],
  packages: [
    { name: "Heavy-Duty Insulated Shipper", type: "Fragile", dimensions: "60 × 40 × 35 cm", maxWeight: 18, quantity: 40, unitPrice: 24.95 },
    { name: "Standard Medium Corrugated Box", type: "Standard", dimensions: "45 × 30 × 25 cm", maxWeight: 12, quantity: 85, unitPrice: 8.50 },
    { name: "Large Apparel Carton", type: "Standard", dimensions: "55 × 35 × 20 cm", maxWeight: 10, quantity: 60, unitPrice: 11.20 },
    { name: "Extra Large Pallet Shipper", type: "Fragile", dimensions: "80 × 60 × 50 cm", maxWeight: 35, quantity: 25, unitPrice: 38.00 },
  ],
  createdBy: { name: "Sofia Bennett", email: "operations@simplishelf.com" },
  createdAt: "2026-08-14T09:30:00.000Z",
  modifiedBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" },
  modifiedAt: "2026-10-22T14:45:00.000Z",
};

export const sampleViewPickupLocationLabels: ViewPickupLocationLabels = {
  title: "Location details",
  subtitle: "Specifications, facility type, status, and external carrier IDs",
  addressTitle: "Pickup location inventory",
  addressSubtitle: "Address, on-hand stock, package counts, and primary facility contact",
  productsTitle: "Products at this location",
  productsSubtitle: "Inventory SKUs, stock levels, and replenishment status currently assigned to this hub",
  packagesTitle: "Packages at this location",
  packagesSubtitle: "Available shipping cartons and protective packaging material inventory",
  inventoryLocationCard: sampleInventoryLocationCardLabels,
  notesTitle: "Operating Instructions & Notes",
  notesSubtitle: "Facility delivery windows, gate security, and dock receiving guidelines",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  locationName: "Location name",
  facilityType: "Facility type",
  status: "Status",
  shipRocketId: "ShipRocket ID",
  shippoId: "Shippo ID",
  country: "Operating country",
  currency: "Currency",
  empty: "—",
};

export const pickupLocationViewProductGrid = {
  ...pickupLocationInventoryProductGridOptions,
  rows: pickupLocationInventoryProductRows,
};

export const pickupLocationViewPackageGrid = {
  ...pickupLocationInventoryPackageGridOptions,
  rows: pickupLocationInventoryPackageRows,
};
