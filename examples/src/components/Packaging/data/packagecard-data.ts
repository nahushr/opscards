import type { PackageCardData } from "@simplishelf/opscards";
import { mockPackageService, mockPickupLocationService } from "../../../services";

const pkg = mockPackageService.getAllRowsSnapshot()[0];
if (!pkg) {
  throw new Error("mockPackageService returned no package records.");
}

const pickupLocations = Array.isArray(pkg.pickupLocations) ? pkg.pickupLocations : [];
const firstMappedId = pickupLocations[0]?.pickupLocationId ?? pickupLocations[0]?.id;
const primaryLocation =
  mockPickupLocationService
    .getAllRowsSnapshot()
    .find((loc) => String(loc.pickupLocationId ?? loc.id) === String(firstMappedId)) ??
  mockPickupLocationService.getAllRowsSnapshot()[0];
if (!primaryLocation) {
  throw new Error("mockPickupLocationService returned no pickup location records.");
}

export const samplePackage: PackageCardData = {
  id: `PKG-${String(pkg.packageId)}`,
  name: String(pkg.packageName),
  quantity: Number(pickupLocations[0].packageQuantity),
  dimensions: {
    length: Number(pkg.length),
    width: Number(pkg.breadth),
    height: Number(pkg.height),
    unit: "cm",
  },
  weight: Number(pkg.maxWeight),
  weightUnit: String(pkg.weightUnit),
  capacity: Number(pkg.capacity),
  capacityUnit: String(pkg.capacityUnit),
  price: Number(pkg.pricePerUnit),
  currency: String(pkg.currency),
  locale: "en-US",
  featured: true,
  images: pkg.images,
  locationName: String(primaryLocation.locationName),
  streetAddress: String(primaryLocation.address.streetAddress),
  city: String(primaryLocation.address.city),
  state: String(primaryLocation.address.state),
  postalCode: String(primaryLocation.address.postalCode),
  country: String(primaryLocation.address.country),
  totalPackages: pickupLocations.reduce(
    (sum: number, l: { packageQuantity: number }) => sum + Number(l.packageQuantity),
    0,
  ),
  locations: pickupLocations,
};
