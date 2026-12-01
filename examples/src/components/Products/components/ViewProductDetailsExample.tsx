import { ViewProductDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleViewProductDetailsData,
  sampleViewProductDetailsLabels,
  viewProductDetailsCards,
  viewProductDetailsTestId,
  viewProductImageGalleryLabels,
  viewProductStockLocationLabels,
} from "../data/viewproductdetails-data";

export default function ViewProductDetailsExample(): JSX.Element {
  return (
    <ViewProductDetails
      testId={viewProductDetailsTestId}
      cards={viewProductDetailsCards}
      data={sampleViewProductDetailsData}
      labels={sampleViewProductDetailsLabels}
      imageGalleryLabels={viewProductImageGalleryLabels}
      locationLabels={viewProductStockLocationLabels}
      icons={{
        "product-details": "inventory",
        "product-variants": "sell",
        "product-notes": "notes",
        "product-audit": "history",
      }}
      onExpandedVariantIdsChange={(ids) =>
        logToShowcaseConsole(`[ViewProductDetails] expandedVariantIds: ${JSON.stringify(ids)}`)
      }
    />
  );
}
