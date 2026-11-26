import { FulfillmentCenterDetailsCard } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleFulfillmentCenterDetailsCardLabels,
  sampleFulfillmentCenterLocation,
} from "../data/fulfillmentcenterdetailscard-data";

export default function FulfillmentCenterDetailsCardExample(): JSX.Element {
  return (
    <div
      style={{ width: "min(100%, 520px)" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[FulfillmentCenterDetailsCard] click: "${text}"`);
      }}
    >
      <FulfillmentCenterDetailsCard
        location={sampleFulfillmentCenterLocation}
        labels={sampleFulfillmentCenterDetailsCardLabels}
        showCard
        showFacilityTag
      />
    </div>
  );
}
