import { InventoryLocationCard } from "@simplishelf/opscards";
import { sampleInventoryLocationCardProps } from "../data/inventorylocationcard-data";

export default function InventoryLocationCardExample(): JSX.Element {
  return <InventoryLocationCard {...sampleInventoryLocationCardProps} />;
}
