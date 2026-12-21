import { ShipmentCourierCard } from "@simplishelf/opscards";
import { shipmentCourierCardProps } from "../data/shipmentcouriercard-data";

export default function ShipmentCourierCardExample(): JSX.Element {
  return (
    <div style={{ maxWidth: 640 }}>
      <ShipmentCourierCard {...shipmentCourierCardProps} />
    </div>
  );
}
