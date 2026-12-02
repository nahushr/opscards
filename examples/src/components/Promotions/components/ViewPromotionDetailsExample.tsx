import { ViewPromotionDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { samplePromotionData } from "../data/viewpromotiondetails-data";

export default function ViewPromotionDetailsExample(): JSX.Element {
  return (
    <div
      style={{ width: "100%" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ViewPromotionDetails] click: "${text}"`);
      }}
    >
      <ViewPromotionDetails data={samplePromotionData} testId="view-promotion-details-example" />
    </div>
  );
}
