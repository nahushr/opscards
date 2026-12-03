import type { InventoryLocationCardData, InventoryLocationCardLabels, InventoryLocationCardProps } from "@simplishelf/opscards";
import { mockPickupLocationService } from "../../../services";

const loc = mockPickupLocationService.getAllRowsSnapshot()[0];
if (!loc) {
  throw new Error("mockPickupLocationService returned no pickup location records.");
}

export const sampleInventoryHub: InventoryLocationCardData = {
  id: String(loc.pickupLocationId),
  name: String(loc.locationName),
  address: [loc.address.streetAddress, loc.address.streetAddress2].filter(Boolean).join(", "),
  city: String(loc.address.city),
  country: String(loc.address.country),
  onHand: Number(loc.inventory.products),
  reorderPoint: Number(loc.inventory.reorderPoint),
  criticalStockLevel: Number(loc.inventory.criticalStockLevel),
  maxStockLevel: Number(loc.inventory.maxStockLevel),
  restockDate: String(loc.inventory.restockDate),
  inventoryValue: Number(loc.inventory.inventoryValue),
  currency: String(loc.currency),
  locale: "en-US",
  contactName: [loc.contact?.firstName, loc.contact?.lastName].filter(Boolean).join(" "),
  contactPhone: String(loc.contact.phone),
  contactCountryCode: String(loc.address.countryCode),
  contactEmail: String(loc.contact.email),

  // Packaging units on-hand & packaging inventory value
  packageOnHand: Number(loc.inventory.packages),
  packageReorderPoint: Number(loc.inventory.packageReorderPoint),
  packageCriticalStockLevel: Number(loc.inventory.packageCriticalStockLevel),
  packageMaxStockLevel: Number(loc.inventory.packageMaxStockLevel),
  packageInventoryValue: Number(loc.inventory.packageInventoryValue),

  // Unique products and packaging types held
  uniqueProductsCount: Number(loc.inventory.uniqueProductsCount),
  uniquePackagesCount: Number(loc.inventory.uniquePackagesCount),

  // Operational throughput: orders pending pickup, in transit, returns in transit
  ordersPendingPickup: Number(loc.inventory.ordersPendingPickup),
  ordersInTransit: Number(loc.inventory.ordersInTransit),
  returnsInTransit: Number(loc.inventory.returnsInTransit),
};

export const sampleInventoryLocationCardLabels: InventoryLocationCardLabels = {
  rootAriaLabelTemplate: "{name} inventory{interactiveHint}",
  interactiveHint: ". Press Enter to open.",
  criticalStock: "Critical stock",
  reorderSoon: "Reorder soon",
  healthyStock: "Healthy stock",
  missingValue: "—",
  uniqueProductsTitleTemplate: "{count} unique product lines stocked",
  uniquePackagesTitleTemplate: "{count} unique packaging types held",
  uniqueProductLabelTemplate: "unique {label}",
  uniquePackageLabelTemplate: "unique {label}",
  uniqueProductSingular: "product",
  uniqueProductsPlural: "products",
  uniquePackageSingular: "package",
  uniquePackagesPlural: "packages",
  productsOnHand: "Products on hand",
  productsInStock: "products in stock",
  productStockValue: "Product stock value",
  packagesOnHand: "Packages on hand",
  packagesInStock: "packages in stock",
  packageStockValue: "Package stock value",
  storageCapacity: "Storage capacity",
  maximumSuffix: "max",
  capacityValueTemplate: "{percent}% ({current} / {maximum} {maximumSuffix})",
  productCapacityAriaLabelTemplate: "{percent} percent of product stock capacity",
  packageCapacityAriaLabelTemplate: "{percent} percent of packaging stock capacity",
  reorderThreshold: "Reorder",
  maximumThreshold: "Max",
  productUnitSingular: "product",
  productUnitPlural: "products",
  packageUnitSingular: "package",
  packageUnitPlural: "packages",
  thresholdTitleTemplate: "{label}: {value}",
  lastRestockedTitleTemplate: "Last restocked: {date}",
  restockedTemplate: "Restocked {date}",
  ordersAndLogistics: "Orders & Logistics",
  pendingPickup: "Pending pickup",
  pendingPickupTitleTemplate: "{count} orders packed and pending carrier pickup",
  inTransit: "In transit",
  inTransitTitleTemplate: "{count} outbound orders in transit to customers",
  returnsInTransit: "Returns in transit",
  returnsInTransitTitleTemplate: "{count} customer returns in transit back to this location",
};

export const sampleInventoryLocationCardProps: InventoryLocationCardProps = {
  data: sampleInventoryHub,
  labels: sampleInventoryLocationCardLabels,
};

