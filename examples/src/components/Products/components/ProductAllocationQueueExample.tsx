import { useEffect, useRef, useState } from "react";
import { ProductAllocationQueue } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  queueGalleryLabelsExport,
  sampleProductAllocationQueue,
  sampleProductAllocationQueueLabels,
} from "../data/productallocationqueue-data";

export default function ProductAllocationQueueExample(): JSX.Element {
  const [localSelectedProductId, setLocalSelectedProductId] = useState<string | number>("alloc-103");
  const [serverSelectedProductId, setServerSelectedProductId] = useState<string | number>("alloc-103");
  const [serverSearch, setServerSearch] = useState("");
  const [serverItems, setServerItems] = useState(sampleProductAllocationQueue);
  const [serverLoading, setServerLoading] = useState(false);
  const firstSearchEffect = useRef(true);

  useEffect(() => {
    if (firstSearchEffect.current) {
      firstSearchEffect.current = false;
      return undefined;
    }

    setServerLoading(true);
    const timeout = window.setTimeout(() => {
      const query = serverSearch.trim().toLocaleLowerCase();
      const matchingItems = query
        ? sampleProductAllocationQueue.filter((item) =>
            [
              item.id,
              item.product.title,
              item.product.brand,
              item.product.sku,
              item.product.sizeLabel,
              item.product.colorLabel,
              item.product.variantLabel,
            ]
              .filter(Boolean)
              .join(" ")
              .toLocaleLowerCase()
              .includes(query),
          )
        : sampleProductAllocationQueue;
      setServerItems(matchingItems);
      setServerLoading(false);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [serverSearch]);

  return (
    <div
      style={{
        display: "grid",
        width: "100%",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
        gap: 16,
        alignItems: "start",
      }}
    >
      <div style={{ display: "grid", alignContent: "start", gap: 8, minWidth: 0 }}>
        <div style={{ display: "grid", gap: 2 }}>
          <strong style={{ color: "#193442", fontSize: 14 }}>Local filtering</strong>
          <span style={{ color: "#526a61", fontSize: 12 }}>
            Search filters the products already passed to the component.
          </span>
        </div>
        <ProductAllocationQueue
          items={sampleProductAllocationQueue}
          labels={sampleProductAllocationQueueLabels}
          imageGalleryLabels={queueGalleryLabelsExport}
          selectedProductId={localSelectedProductId}
          onSelectProduct={(item) => setLocalSelectedProductId(item.id)}
          onCustomConsoleLog={(event, payload) =>
            logToShowcaseConsole(`[ProductAllocationQueue:local] ${event}: ${JSON.stringify(payload)}`)
          }
          maxListHeight={360}
          testId="product-allocation-queue-local-example"
        />
      </div>
      <div style={{ display: "grid", alignContent: "start", gap: 8, minWidth: 0 }}>
        <div style={{ display: "grid", gap: 2 }}>
          <strong style={{ color: "#193442", fontSize: 14 }}>Server-side filtering</strong>
          <span style={{ color: "#526a61", fontSize: 12 }}>
            The parent fetches matches and passes the results and loading state.
          </span>
        </div>
        <ProductAllocationQueue
          items={serverItems}
          labels={sampleProductAllocationQueueLabels}
          imageGalleryLabels={queueGalleryLabelsExport}
          filterMode="server"
          searchValue={serverSearch}
          onSearchChange={setServerSearch}
          loading={serverLoading}
          selectedProductId={serverSelectedProductId}
          onSelectProduct={(item) => setServerSelectedProductId(item.id)}
          onCustomConsoleLog={(event, payload) =>
            logToShowcaseConsole(`[ProductAllocationQueue:server] ${event}: ${JSON.stringify(payload)}`)
          }
          maxListHeight={360}
          testId="product-allocation-queue-server-example"
        />
      </div>
    </div>
  );
}
