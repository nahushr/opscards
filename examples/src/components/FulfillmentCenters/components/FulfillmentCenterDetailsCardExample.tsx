import { FulfillmentCenterDetailsCard } from "@simplishelf/opscards";
import { fulfillmentCenterDetailsCardProps } from "../data/fulfillmentcenterdetailscard-data";

export default function FulfillmentCenterDetailsCardExample(): JSX.Element {
  return <FulfillmentCenterDetailsCard {...fulfillmentCenterDetailsCardProps} />;
}
