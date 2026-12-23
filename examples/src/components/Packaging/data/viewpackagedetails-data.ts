import type { ViewPackageDetailsData, ViewPackageDetailsProps } from "@simplishelf/opscards";
import { fetchPackages } from "../../../mockservices";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

/** Fetches the complete view payload from mockPackageService. */
function getSampleViewPackageDetailsData(): ViewPackageDetailsData {
  const pkg = fetchPackages({ start: 0, end: 1 })[0];
  if (!pkg) {
    throw new Error("mockPackageService returned no package records.");
  }
  return pkg.viewPackageDetailsData;
}

export const sampleViewPackageDetailsData: ViewPackageDetailsData = getSampleViewPackageDetailsData();

export const viewPackageDetailsTestId = "view-package-details";

export const viewPackageDetailsProps: ViewPackageDetailsProps = {
  testId: viewPackageDetailsTestId,
  style: { width: "100%" },
  data: sampleViewPackageDetailsData,
  inventoryDialog: pickupLocationInventoryDialog,
  icons: {
    details: "package",
    name: "package",
    type: "sell",
    length: "dimensions",
    breadth: "dimensions",
    height: "dimensions",
    maxWeight: "weight",
    capacity: "items",
    packingWeightLimit: "weight",
    currency: "currency",
    pricePerUnit: "pricing",
    images: "images",
    locations: "warehouse",
    notes: "notes",
    audit: "history",
  },
};
