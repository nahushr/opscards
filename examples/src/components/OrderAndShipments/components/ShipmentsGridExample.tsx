import { ShipmentsGrid } from "@simplishelf/opscards";
import { shipmentsGridProps } from "../data/shipmentsgrid-data";

export default function ShipmentsGridExample(): JSX.Element {
  return <ShipmentsGrid {...shipmentsGridProps} />;
}
