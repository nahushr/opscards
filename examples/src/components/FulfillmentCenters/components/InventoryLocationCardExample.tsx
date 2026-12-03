import { InventoryLocationCard } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleInventoryHub } from "../data/inventorylocationcard-data";

export default function InventoryLocationCardExample(): JSX.Element {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%" }}>
      <div style={{ width: "min(100%, 560px)" }}>
        <InventoryLocationCard
          data={sampleInventoryHub}
          layout="vertical"
          onClick={(location) =>
            logToShowcaseConsole(`[InventoryLocationCard] click: ${location.name} (${location.onHand} on hand)`)
          }
          onHover={(location) =>
            logToShowcaseConsole(`[InventoryLocationCard] hover: ${location.name}`)
          }
          testId="inventory-location-card-example"
        />
      </div>
      <div style={{ width: "100%" }}>
        <InventoryLocationCard
          data={sampleInventoryHub}
          layout="horizontal"
          onClick={(location) =>
            logToShowcaseConsole(`[InventoryLocationCard horizontal] click: ${location.name} (${location.onHand} on hand)`)
          }
          onHover={(location) =>
            logToShowcaseConsole(`[InventoryLocationCard horizontal] hover: ${location.name}`)
          }
          testId="inventory-location-card-horizontal-example"
        />
      </div>
    </div>
  );
}
