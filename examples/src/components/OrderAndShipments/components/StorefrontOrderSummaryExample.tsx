import { responsiveMetrics, StorefrontOrderSummary, StorefrontPressable } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleStorefrontOrderSummaryLabels,
  sampleStorefrontOrderSummaryValues,
} from "../data/storefrontordersummary-data";

export default function StorefrontOrderSummaryExample(): JSX.Element {
  return (
    <div style={{ width: "100%", maxWidth: 520 }}>
      <StorefrontOrderSummary
        labels={sampleStorefrontOrderSummaryLabels}
        metrics={responsiveMetrics(false, false, 520)}
        products={sampleStorefrontOrderSummaryValues.products}
        discounts={sampleStorefrontOrderSummaryValues.discounts}
        packaging={sampleStorefrontOrderSummaryValues.packaging}
        shipping={sampleStorefrontOrderSummaryValues.shipping}
        insurance={sampleStorefrontOrderSummaryValues.insurance}
        salesTax={sampleStorefrontOrderSummaryValues.salesTax}
        total={sampleStorefrontOrderSummaryValues.total}
        footerContent={
          <StorefrontPressable
            className="ops-storefront-order-summary__checkout-button"
            onPress={() => logToShowcaseConsole("[StorefrontOrderSummary] click: Continue to checkout ($407.74)")}
          >
            Continue to checkout
          </StorefrontPressable>
        }
      />
    </div>
  );
}
