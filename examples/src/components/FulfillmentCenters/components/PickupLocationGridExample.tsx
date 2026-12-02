import { PickupLocationGrid } from "@simplishelf/opscards";
import { pickupLocationGridProps } from "../data/pickuplocationgrid-data";

export default function PickupLocationGridExample(): JSX.Element {
  return <PickupLocationGrid {...pickupLocationGridProps} />;
}
