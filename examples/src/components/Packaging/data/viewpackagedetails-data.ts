import type { ViewPackageDetailsData } from "@simplishelf/opscards";
import { mockPackageService } from "../../../services";

/** Fetches sample view package details from mockPackageService (serverPackages500.json). */
function getSampleViewPackageDetailsData(): ViewPackageDetailsData {
  const pkg = mockPackageService.getAllRowsSnapshot()[0];
  if (!pkg) {
    throw new Error("mockPackageService returned no package records.");
  }

  return {
    name: String(pkg.packageName),
    type: String(pkg.packageType),
    length: Number(pkg.length),
    breadth: Number(pkg.breadth),
    height: Number(pkg.height),
    maxWeight: Number(pkg.maxWeight),
    capacity: Number(pkg.capacity),
    packingWeightLimit: Number(pkg.packingWeightLimit),
    currency: String(pkg.currency),
    pricePerUnit: Number(pkg.pricePerUnit),
    notes: String(pkg.notes),
    createdBy: pkg.createdByUserInfo,
    createdAt: String(pkg.createdAt),
    modifiedBy: pkg.createdByUserInfo,
    modifiedAt: String(pkg.createdAt),
    images: pkg.images,
    locations: (pkg.pickupLocations as Array<{ id: string | number; name: string; packageQuantity: number }>).map(
      (loc) => ({
        id: loc.id,
        name: loc.name,
        quantity: loc.packageQuantity,
      }),
    ),
  };
}

export const sampleViewPackageDetailsData: ViewPackageDetailsData = getSampleViewPackageDetailsData();

export const viewPackageDetailsTestId = "view-package-details";
