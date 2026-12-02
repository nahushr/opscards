import { ViewPackageDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleViewPackageDetailsData } from "../data/viewpackagedetails-data";

export default function ViewPackageDetailsExample(): JSX.Element {
  return (
    <ViewPackageDetails
      testId="view-package-details-example"
      data={sampleViewPackageDetailsData}
      icons={{
        details: "package",
        images: "images",
        locations: "warehouse",
        notes: "notes",
        audit: "history",
      }}
    />
  );
}
