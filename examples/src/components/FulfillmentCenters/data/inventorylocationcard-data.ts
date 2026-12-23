import type { InventoryLocationCardData, InventoryLocationCardLabels, InventoryLocationCardProps } from "@simplishelf/opscards";
import { fetchPickupLocations } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const loc = fetchPickupLocations({ start: 0, end: 1 })[0];
if (!loc) {
  throw new Error("mockPickupLocationService returned no pickup location records.");
}

export const sampleInventoryHub: InventoryLocationCardData = {
  ...loc.inventoryCardData,
  locale: "en-US",
  contactPhone: "",
  restockDate: "",
  packageRestockDate: "",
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
  layout: "vertical",
  testId: "inventory-location-card-example",
  style: { width: "min(100%, 560px)" },
  onClick: (location) => logToShowcaseConsole(`[InventoryLocationCard] click: ${location.name} (${location.onHand} on hand)`),
  onHover: (location) => logToShowcaseConsole(`[InventoryLocationCard] hover: ${location.name}`),
};

