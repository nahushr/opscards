import { PackageCard } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  packageCardStockLocationLabels,
  samplePackage,
  samplePackageCardLabels,
} from "../data/packagecard-data";

export default function PackageCardExample(): JSX.Element {
  return (
    <div style={{ width: "min(100%, 560px)" }}>
      <PackageCard
        data={samplePackage}
        labels={samplePackageCardLabels}
        stockLocationLabels={packageCardStockLocationLabels}
        onClick={(pkg) =>
          logToShowcaseConsole(`[PackageCard] click: ${pkg.name ?? "package"} (ID #${String(pkg.id ?? "")})`)
        }
      />
    </div>
  );
}
