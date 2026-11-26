import { GridPurchaseOrderCell } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleGridPurchaseOrder } from "../data/gridpurchaseordercell-data";

export default function GridPurchaseOrderCellExample(): JSX.Element {
  return (
    <div
      style={{ width: "min(100%, 480px)" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[GridPurchaseOrderCell] click: "${text}"`);
      }}
    >
      <GridPurchaseOrderCell data={sampleGridPurchaseOrder} card />
    </div>
  );
}
