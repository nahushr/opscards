import type { ViewPickupLocationData, ViewPickupLocationLabels } from "@simplishelf/opscards";
import { mockPackageService, mockPickupLocationService, mockProductService } from "../../../services";
import { sampleInventoryLocationCardLabels } from "./inventorylocationcard-data";

/** Fetches sample view pickup location details from mockPickupLocationService (serverPickupLocations500.json). */
function getSampleViewPickupLocationData(): ViewPickupLocationData {
  const loc = mockPickupLocationService.getAllRowsSnapshot()[0];
  if (!loc) {
    throw new Error("mockPickupLocationService returned no pickup location records.");
  }

  const products = mockProductService.getAllRowsSnapshot().slice(0, 5).map((product) => {
    const firstVariant = Array.isArray(product.variants) ? product.variants[0] : undefined;
    const quantity = Number(firstVariant?.availableQuantity ?? 0);
    return {
      sku: String(firstVariant?.sku ?? product.sku),
      title: String(product.title),
      brand: String(product.brand),
      category: String(product.categoryFullPath),
      variant: [firstVariant?.sizeLabel, firstVariant?.colorLabel].filter(Boolean).join(" · "),
      quantity,
      lastRestockDate: String(loc.inventory.restockDate),
      status: quantity > 20 ? "In Stock" : "Low Stock",
    };
  });

  const packages = mockPackageService.getAllRowsSnapshot().slice(0, 4).map((pkg) => {
    const matchedLoc = Array.isArray(pkg.pickupLocations)
      ? pkg.pickupLocations.find(
          (item: { pickupLocationId?: number | string; id?: number | string }) =>
            String(item.pickupLocationId ?? item.id) === String(loc.pickupLocationId),
        ) ?? pkg.pickupLocations[0]
      : undefined;
    return {
      name: String(pkg.packageName),
      type: String(pkg.packageType),
      dimensions: `${pkg.length} × ${pkg.breadth} × ${pkg.height} cm`,
      maxWeight: Number(pkg.maxWeight),
      capacity: Number(pkg.capacity),
      capacityUnit: String(pkg.capacityUnit),
      quantity: Number(matchedLoc?.packageQuantity ?? 0),
      lastRestockDate: String(loc.inventory.packageRestockDate),
      unitPrice: Number(pkg.pricePerUnit),
      currency: String(pkg.currency),
    };
  });

  const contactName = [loc.contact?.firstName, loc.contact?.lastName].filter(Boolean).join(" ");

  return {
    pickupLocationId: loc.pickupLocationId,
    locationName: String(loc.locationName),
    facilityType: String(loc.facilityType),
    status: String(loc.status),
    country: String(loc.country),
    currency: String(loc.currency),
    shipRocketPickupLocationId: String(loc.shipRocketPickupLocationId),
    shippoAddressId: String(loc.shippoAddressId),
    address: loc.address,
    contactName,
    contactEmail: String(loc.contact.email),
    contactPhone: String(loc.contact.phone),
    inventory: loc.inventory,
    notes: String(loc.notes),
    products,
    packages,
    createdBy: loc.createdByUserInfo,
    createdAt: String(loc.createdAt),
    modifiedBy: loc.createdByUserInfo,
    modifiedAt: String(loc.createdAt),
  };
}

export const sampleViewPickupLocationData: ViewPickupLocationData = getSampleViewPickupLocationData();

export const viewPickupLocationDetailsTestId = "view-pickup-location-details";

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
