import { ViewPickupLocationDetails } from "@simplishelf/opscards";
import { mockPackageService, mockProductService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryProductGridOptions,
} from "../data/pickuplocationgrid-data";
import { sampleViewPickupLocationData, viewPickupLocationDetailsTestId } from "../data/viewpickuplocationdetails-data";

export default function ViewPickupLocationDetailsExample(): JSX.Element {
  return (
    <div
      style={{ width: "100%" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ViewPickupLocationDetails] click: "${text}"`);
      }}
    >
      <ViewPickupLocationDetails
        data={sampleViewPickupLocationData}
        icons={{
          details: "warehouse",
          address: "location",
          products: "inventory",
          packages: "package",
          notes: "notes",
          audit: "history",
        }}
        productGrid={{
          ...pickupLocationInventoryProductGridOptions,
          paginationMode: "server",
          filterMode: "server",
          sortingMode: "server",
          gridPreferenceDefaultPageSize: 5,
          endpoints: {
            fetchData: (request) => mockProductService.fetchData(request),
          },
        }}
        packageGrid={{
          ...pickupLocationInventoryPackageGridOptions,
          paginationMode: "server",
          filterMode: "server",
          sortingMode: "server",
          gridPreferenceDefaultPageSize: 5,
          endpoints: {
            fetchData: (request) => mockPackageService.fetchData(request),
          },
        }}
        testId={viewPickupLocationDetailsTestId}
      />
    </div>
  );
}
