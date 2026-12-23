import type { PackageCardData, PackageCardProps } from "@simplishelf/opscards";
import { fetchPackages } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

const pkg = fetchPackages({ start: 0, end: 1 })[0];
if (!pkg) {
  throw new Error("mockPackageService returned no package records.");
}

export const samplePackage: PackageCardData = pkg.packageCardData;

export const packageCardProps: PackageCardProps = {
  data: samplePackage,
  inventoryDialog: pickupLocationInventoryDialog,
  testId: "package-card-example",
  style: { width: "min(100%, 560px)" },
  onClick: (pkg) => logToShowcaseConsole(
    `[PackageCard] click: ${pkg.name ?? "package"} (ID #${String(pkg.id ?? "")})`,
  ),
};
