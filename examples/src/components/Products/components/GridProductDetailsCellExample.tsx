import { GridProductDetailsCell } from "@simplishelf/opscards";
import { gridProductDetailsCellTestId, sampleGridProductDetailsProps } from "../data/gridproductdetailscell-data";

export default function GridProductDetailsCellExample(): JSX.Element {
  return (
    <GridProductDetailsCell
      {...sampleGridProductDetailsProps}
      testId={gridProductDetailsCellTestId}
    />
  );
}
