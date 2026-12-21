import { ShipmentDetailsAndDestinations } from "@simplishelf/opscards";
import { shipmentDetailsAndDestinationsProps } from "../data/shipmentdetailsanddestinations-data";

export default function ShipmentDetailsAndDestinationsExample(): JSX.Element {
  return <ShipmentDetailsAndDestinations {...shipmentDetailsAndDestinationsProps} />;
}
