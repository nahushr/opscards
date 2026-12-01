import { useState } from "react";
import { ProductItemCard, type PurchaseOrderLineItemData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  productItemCardTestId,
  productItemSubDetailsLabels,
  sampleLineItems,
  sampleProductItemCardLabels,
} from "../data/productitemcard-data";

export default function ProductItemCardExample(): JSX.Element {
  const [items, setItems] = useState<PurchaseOrderLineItemData[]>(sampleLineItems);

  return (
    <ProductItemCard
      testId={productItemCardTestId}
      items={items}
      onItemsChange={(nextItems) => {
        setItems(nextItems);
        logToShowcaseConsole(`[ProductItemCard] itemsChange (${nextItems.length} items)`);
      }}
      labels={sampleProductItemCardLabels}
      productDetailsLabels={productItemSubDetailsLabels}
      isView={false}
      disabled={false}
    />
  );
}
