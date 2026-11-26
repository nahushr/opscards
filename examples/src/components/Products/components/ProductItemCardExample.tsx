import { useState } from "react";
import { ProductItemCard, type PurchaseOrderLineItemData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  productItemSubDetailsLabels,
  sampleLineItem,
  sampleProductItemCardLabels,
} from "../data/productitemcard-data";

const initialItems: PurchaseOrderLineItemData[] = [
  sampleLineItem,
  {
    ...sampleLineItem,
    productId: 102,
    productVariantId: 202,
    title: "Insulated Alpine Gloves",
    productTitle: "Insulated Alpine Gloves",
    sku: "GLV-ALP-002",
    variantLabel: "Large / Black",
    quantity: 10,
    pricePerUnit: 64,
  },
];

export default function ProductItemCardExample(): JSX.Element {
  const [items, setItems] = useState<PurchaseOrderLineItemData[]>(initialItems);

  return (
    <ProductItemCard
      items={items}
      onItemsChange={(nextItems) => {
        setItems(nextItems);
        logToShowcaseConsole(`[ProductItemCard] itemsChange (${nextItems.length} items)`);
      }}
      labels={sampleProductItemCardLabels}
      productDetailsLabels={productItemSubDetailsLabels}
      onCustomConsoleLog={(event, payload) =>
        logToShowcaseConsole(`[ProductItemCard] ${event}: ${JSON.stringify(payload)}`)
      }
      isView={false}
      disabled={false}
    />
  );
}
