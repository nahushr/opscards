import { mockPackageService } from "../../../services";

const pkg = mockPackageService.getAllRowsSnapshot()[0];
if (!pkg) {
  throw new Error("mockPackageService returned no package records.");
}

export const sampleGridPackageDetails = {
  title: String(pkg.packageName),
  type: String(pkg.packageType),
  price: Number(pkg.pricePerUnit),
  currency: String(pkg.currency),
  locale: "en-US",
  weight: Number(pkg.maxWeight),
  weightUnit: String(pkg.weightUnit),
  capacity: Number(pkg.capacity),
  capacityUnit: String(pkg.capacityUnit),
  images: pkg.images,
  dimensions: {
    length: Number(pkg.length),
    width: Number(pkg.breadth),
    height: Number(pkg.height),
    unit: "cm",
  },
};
