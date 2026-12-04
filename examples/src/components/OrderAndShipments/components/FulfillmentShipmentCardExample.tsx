import { FulfillmentShipmentCard } from "@simplishelf/opscards";
import { fulfillmentShipmentCardProps } from "../data";

export default function FulfillmentShipmentCardExample(): JSX.Element {
  return <FulfillmentShipmentCard {...fulfillmentShipmentCardProps} />;
}
