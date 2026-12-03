import { GridPackageDetailsCell } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleGridPackageDetails } from "../data/gridpackagedetailscell-data";

export default function GridPackageDetailsCellExample(): JSX.Element {
  return (
    <div
      style={{
        width: "min(100%, 520px)",
        padding: 18,
        border: "1px solid #e2ebe4",
        borderRadius: 16,
        background: "#fff",
        boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
      }}
      onClickCapture={(e) => {
        const target = e.target as HTMLElement;
        logToShowcaseConsole(`[GridPackageDetailsCell] click: ${target.tagName.toLowerCase()} "${target.textContent?.trim().slice(0, 50) ?? ""}"`);
      }}
    >
      <GridPackageDetailsCell testId="grid-package-details-cell-example" {...sampleGridPackageDetails} />
    </div>
  );
}
