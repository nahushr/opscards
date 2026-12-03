import { ViewPackageDetails } from "@simplishelf/opscards";
import { sampleViewPackageDetailsData, viewPackageDetailsTestId } from "../data/viewpackagedetails-data";

export default function ViewPackageDetailsExample(): JSX.Element {
  return (
    <ViewPackageDetails
      testId={viewPackageDetailsTestId}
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
