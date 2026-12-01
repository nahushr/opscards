import { ProductVariantGridDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { productVariantGridDetailsTestId, sampleProductVariantGridProps } from "../data/productvariantgriddetails-data";

export default function ProductVariantGridDetailsExample(): JSX.Element {
  return (
    <ProductVariantGridDetails
      {...sampleProductVariantGridProps}
      testId={productVariantGridDetailsTestId}
      onQuantityChange={(productId, variantId, quantity) =>
        logToShowcaseConsole(
          `[ProductVariantGridDetails] quantityChange: product #${productId}, variant #${variantId} -> ${quantity}`,
        )
      }
    />
  );
}
