import { ProductSubDetailsComponent } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleProductSubDetailsData,
  sampleProductSubDetailsLabels,
} from "../data/productsubdetailscomponent-data";

export default function ProductSubDetailsComponentExample(): JSX.Element {
  return (
    <ProductSubDetailsComponent
      data={sampleProductSubDetailsData}
      labels={sampleProductSubDetailsLabels}
      onWarrantyClick={(warranty) =>
        logToShowcaseConsole(`[ProductSubDetailsComponent] warrantyClick: ${String(warranty ?? "").slice(0, 80)}`)
      }
      onReturnPolicyClick={(policy, days) =>
        logToShowcaseConsole(`[ProductSubDetailsComponent] returnPolicyClick: days=${days}, len=${String(policy ?? "").length}`)
      }
      testId="product-sub-details-example"
    />
  );
}
