import { ProductVariantGridDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleProductVariantGridProps } from "../data/productvariantgriddetails-data";

export default function ProductVariantGridDetailsExample(): JSX.Element {
  return (
    <div style={{ width: "min(100%, 1240px)" }}>
      <ProductVariantGridDetails
        {...sampleProductVariantGridProps}
        onQuantityChange={(productId, variantId, quantity) =>
          logToShowcaseConsole(
            `[ProductVariantGridDetails] quantityChange: product #${productId}, variant #${variantId} -> ${quantity}`,
          )
        }
        onCustomConsoleLog={(event, payload) =>
          logToShowcaseConsole(`[ProductVariantGridDetails] ${event}: ${JSON.stringify(payload)}`)
        }
      />
    </div>
  );
}
