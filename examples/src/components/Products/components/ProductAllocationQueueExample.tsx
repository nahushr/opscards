import { ProductAllocationQueue } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  fetchAllocationQueueItems,
  productAllocationQueueTestId,
  sampleProductAllocationQueueLabels,
} from "../data/productallocationqueue-data";

export default function ProductAllocationQueueExample(): JSX.Element {
  return (
    <ProductAllocationQueue
      fetchItems={fetchAllocationQueueItems}
      initialLimit={25}
      filterMode="server"
      defaultSelectedProductId="alloc-1000"
      labels={sampleProductAllocationQueueLabels}
      onSelectProduct={(item) =>
        logToShowcaseConsole(`[ProductAllocationQueue] selectProduct: ${item.id} (${item.product.title})`)
      }
      maxListHeight={360}
      testId={productAllocationQueueTestId}
    />
  );
}
