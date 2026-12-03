import type { ProductStockLocationListLabels } from "@simplishelf/opscards";
import { mockPickupLocationService } from "../../../services";

export const sampleProductStockLocationLabels: ProductStockLocationListLabels = {
  title: "Inventory",
  locationSingular: "location",
  locationPlural: "locations",
  productSingular: "product",
  productPlural: "products",
  packageSingular: "package",
  packagePlural: "packages",
  productsLabel: "Products",
  packagesLabel: "Packages",
  unavailableProductSummary: "Product count unavailable",
  incompletePackageSummary: "Package count incomplete",
  unknownCount: "—",
  emptyText: "No locations assigned",
  summarySeparator: " · ",
  inventoryAriaLabel: "Inventory",
  dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
  productCountAtLocationAriaLabel: "{count} products at {location}",
  unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
  packageCountAtLocationAriaLabel: "{count} packages at {location}",
};

export const sampleStockLocations = mockPickupLocationService
  .getAllRowsSnapshot()
  .slice(0, 40)
  .map((loc) => ({
    id: loc.pickupLocationId,
    name: String(loc.locationName),
    quantity: Number(loc.productCount),
    packageQuantity: Number(loc.packageCount),
  }));
