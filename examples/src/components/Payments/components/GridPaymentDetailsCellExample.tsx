import { GridPaymentDetailsCell } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { samplePaymentDetailsData } from "../data/gridpaymentdetailscell-data";

export default function GridPaymentDetailsCellExample(): JSX.Element {
  return (
    <div
      style={{ width: "min(100%, 480px)" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[GridPaymentDetailsCell] click: "${text}"`);
      }}
    >
      <GridPaymentDetailsCell data={samplePaymentDetailsData} card />
    </div>
  );
}
