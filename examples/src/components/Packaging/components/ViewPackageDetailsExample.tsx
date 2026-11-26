import { ViewPackageDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleViewPackageDetailsData,
  sampleViewPackageDetailsLabels,
  viewPackageImageGalleryLabels,
  viewPackageStockLocationLabels,
} from "../data/viewpackagedetails-data";

export default function ViewPackageDetailsExample(): JSX.Element {
  return (
    <div
      style={{ width: "100%" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ViewPackageDetails] click: "${text}"`);
      }}
    >
      <ViewPackageDetails
        data={sampleViewPackageDetailsData}
        labels={sampleViewPackageDetailsLabels}
        icons={{
          details: "package",
          images: "images",
          locations: "warehouse",
          notes: "notes",
          audit: "history",
        }}
        imageGalleryLabels={viewPackageImageGalleryLabels}
        locationLabels={viewPackageStockLocationLabels}
      />
    </div>
  );
}
