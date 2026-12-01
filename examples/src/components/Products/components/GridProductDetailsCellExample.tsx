import { GridProductDetailsCell } from "@simplishelf/opscards";
import { gridProductDetailsCellTestId, sampleGridProductDetailsProps } from "../data/gridproductdetailscell-data";

export default function GridProductDetailsCellExample(): JSX.Element {
  return (
    <div
      style={{
        width: "min(100%, 820px)",
        padding: 18,
        border: "1px solid #e2ebe4",
        borderRadius: 16,
        background: "#fff",
        boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
      }}
    >
      <GridProductDetailsCell
        {...sampleGridProductDetailsProps}
        testId={gridProductDetailsCellTestId}
      />
    </div>
  );
}
