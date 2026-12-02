import { ViewLeadDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleLeadDetailsData } from "../data/viewleaddetails-data";

export default function ViewLeadDetailsExample(): JSX.Element {
  return (
    <div
      style={{ width: "100%" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ViewLeadDetails] click: "${text}"`);
      }}
    >
      <ViewLeadDetails data={sampleLeadDetailsData} testId="view-lead-details-example" />
    </div>
  );
}
