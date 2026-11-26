import { useState } from "react";
import { ProductPickerCard } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleProductPickerCardLabels,
  sampleProductPickerPackagingOptions,
  sampleProductPickerProducts,
} from "../data/productpickercard-data";

export default function ProductPickerCardExample(): JSX.Element {
  const [selectedLines, setSelectedLines] = useState<Array<{ productId: number; productVariantId?: number }>>([]);

  return (
    <ProductPickerCard
      products={sampleProductPickerProducts}
      packagingOptions={sampleProductPickerPackagingOptions}
      labels={sampleProductPickerCardLabels}
      selectedProductLines={selectedLines}
      onPackagingChange={(packagingType, productId, variantId) =>
        logToShowcaseConsole(
          `[ProductPickerCard] packagingChange: ${packagingType} (product #${productId}, variant #${variantId ?? "none"})`,
        )
      }
      onAdd={(productId, variantId, quantity, pricePerUnit, packagingType) => {
        setSelectedLines((prev) => [...prev, { productId, productVariantId: variantId }]);
        logToShowcaseConsole(
          `[ProductPickerCard] add: product #${productId}, variant #${variantId ?? "none"}, qty ${quantity}, unitPrice ${pricePerUnit}, packaging ${packagingType ?? "default"}`,
        );
      }}
      onCustomConsoleLog={(event, payload) =>
        logToShowcaseConsole(`[ProductPickerCard] ${event}: ${JSON.stringify(payload)}`)
      }
    />
  );
}
