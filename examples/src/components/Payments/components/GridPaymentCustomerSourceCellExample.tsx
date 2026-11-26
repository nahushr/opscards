import { GridPaymentCustomerSourceCell } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleCustomerSourceData } from "../data/gridpaymentcustomersourcecell-data";

export default function GridPaymentCustomerSourceCellExample(): JSX.Element {
  return (
    <div
      style={{ width: "min(100%, 480px)" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[GridPaymentCustomerSourceCell] click: "${text}"`);
      }}
    >
      <GridPaymentCustomerSourceCell data={sampleCustomerSourceData} card />
    </div>
  );
}
