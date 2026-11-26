import { ProductSubDetailsComponent } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleProductSubDetailsData,
  sampleProductSubDetailsLabels,
} from "../data/productsubdetailscomponent-data";

export default function ProductSubDetailsComponentExample(): JSX.Element {
  return (
    <div
      style={{
        width: "100%",
        padding: 22,
        border: "1px solid #e5e9e5",
        borderRadius: 16,
        background: "#fff",
      }}
    >
      <ProductSubDetailsComponent
        data={sampleProductSubDetailsData}
        labels={sampleProductSubDetailsLabels}
        onWarrantyClick={(warranty) =>
          logToShowcaseConsole(`[ProductSubDetailsComponent] warrantyClick: ${String(warranty ?? "").slice(0, 80)}`)
        }
        onReturnPolicyClick={(policy, days) =>
          logToShowcaseConsole(`[ProductSubDetailsComponent] returnPolicyClick: days=${days}, len=${String(policy ?? "").length}`)
        }
        onCustomConsoleLog={(event, payload) =>
          logToShowcaseConsole(`[ProductSubDetailsComponent] ${event}: ${JSON.stringify(payload)}`)
        }
        testId="product-sub-details-example"
      />
    </div>
  );
}
