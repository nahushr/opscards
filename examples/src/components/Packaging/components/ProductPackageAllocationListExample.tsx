import { ProductPackageAllocationList } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleProductPackageAllocationLabels,
  sampleProductPackageAllocations,
} from "../data/productpackageallocationlist-data";

export default function ProductPackageAllocationListExample(): JSX.Element {
  return (
    <div
      style={{ width: "min(100%, 820px)" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ProductPackageAllocationList] click: "${text}"`);
      }}
    >
      <ProductPackageAllocationList
        packages={sampleProductPackageAllocations}
        labels={sampleProductPackageAllocationLabels}
        summary="10 cartons allocated · scroll inside any carton to inspect packed SKUs"
      />
    </div>
  );
}
