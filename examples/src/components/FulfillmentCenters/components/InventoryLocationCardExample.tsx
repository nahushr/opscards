import { InventoryLocationCard } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleInventoryHub,
  sampleInventoryLocationCardLabels,
} from "../data/inventorylocationcard-data";

export default function InventoryLocationCardExample(): JSX.Element {
  return (
    <div style={{ width: "min(100%, 560px)" }}>
      <InventoryLocationCard
        data={sampleInventoryHub}
        labels={sampleInventoryLocationCardLabels}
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
  );
}
