import { ViewPickupLocationDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Tables/pickupLocationInventoryGridOptions";
import {
  sampleViewPickupLocationData,
  sampleViewPickupLocationLabels,
} from "../data/viewpickuplocationdetails-data";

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
        labels={sampleViewPickupLocationLabels}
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
          rows: pickupLocationInventoryProductRows,
        }}
        packageGrid={{
          ...pickupLocationInventoryPackageGridOptions,
          rows: pickupLocationInventoryPackageRows,
        }}
      />
    </div>
  );
}
