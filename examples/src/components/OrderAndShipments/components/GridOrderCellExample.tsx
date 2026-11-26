import { GridOrderCell } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleGridOrder } from "../data/gridordercell-data";

export default function GridOrderCellExample(): JSX.Element {
  return (
    <div
      style={{ width: "min(100%, 480px)" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[GridOrderCell] click: "${text}"`);
      }}
    >
      <GridOrderCell data={sampleGridOrder} card />
    </div>
  );
}
